// ListenBrainz 听歌上报插件（YesPlayMusic 3.0）。
//
// 不提供音乐，只把听过的歌记到 ListenBrainz：开始播放时更新「正在听」，听够了（规则由应用
// 判断，见插件开发指南「听歌上报」）就提交一条。不管歌来自本地还是别的插件都会上报。
//
// 也可以填自建服务的地址（Koito、Maloja 等兼容 ListenBrainz API 的服务）。
// 上报失败（断网、服务暂时不可用、限流）的记录存起来，下次上报时一起补上。

const t = host.t;
const tf = (text, vars) => t(text).replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));

const officialServer = "https://api.listenbrainz.org";

/// 离线队列最多存这么多条；一次最多提交这么多条。
const queueMax = 1000;
const batchMax = 100;

function fail(code, message) {
  const e = new Error(message || code);
  e.code = code;
  return e;
}

function token() {
  const v = String(host.setting("token") || "").trim();
  if (!v) throw fail("setup", t("请先在插件设置里填写 User token"));
  return v;
}

/// API 根地址。用户可能填到 /1 为止，也可能带着结尾的斜杠，都接受。
function server() {
  const s = String(host.setting("server") || "").trim().replace(/\/+$/, "").replace(/\/1$/, "");
  return s || officialServer;
}

class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

/// status 为 0 表示没连上。
const retryable = (e) => e.status === 0 || e.status === 429 || e.status >= 500;

async function api(path, { method = "GET", body } = {}) {
  const tok = token();
  let r;
  try {
    r = await fetch(`${server()}/1/${path}`, {
      method,
      headers: {
        Authorization: `Token ${tok}`,
        ...(body ? { "Content-Type": "application/json" } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (e) {
    throw new ApiError(0, tf("连不上 {server}：{msg}", { server: server(), msg: e.message }));
  }
  let j = null;
  try {
    j = await r.json();
  } catch (_) {}
  if (r.status === 401) {
    throw Object.assign(new ApiError(401, t("User token 无效，请检查插件设置")), { code: "setup" });
  }
  if (!r.ok) throw new ApiError(r.status, j?.error || `HTTP ${r.status}`);
  return j;
}

// ───── 账号 ─────

export async function account() {
  if (!String(host.setting("token") || "").trim()) return null;
  try {
    const j = await api("validate-token");
    if (!j?.valid || !j.user_name) return null;
    host.storage.set("user", j.user_name);
    return { id: j.user_name, name: j.user_name };
  } catch (e) {
    if (e.code === "setup") return null;
    // 断网时用上次的名字，也算登录着
    const name = host.storage.get("user");
    return name ? { id: name, name } : null;
  }
}

// ───── 听歌上报 ─────

function metaOf(track) {
  const artists = (track.artists || []).map((a) => a.name).filter(Boolean);
  if (!artists.length || !track.name) return null;
  const info = { submission_client: "YesPlayMusic", media_player: "YesPlayMusic" };
  if (artists.length > 1) info.artist_names = artists;
  // 用秒：Maloja 只认 duration，ListenBrainz 和 Koito 两种都认
  if (track.duration) info.duration = Math.round(track.duration / 1000);
  const m = { artist_name: artists.join(", "), track_name: track.name, additional_info: info };
  if (track.album?.name) m.release_name = track.album.name;
  return m;
}

export async function nowPlaying({ track }) {
  if (!String(host.setting("token") || "").trim()) return;
  const m = metaOf(track);
  if (!m) return;
  await api("submit-listens", {
    method: "POST",
    body: { listen_type: "playing_now", payload: [{ track_metadata: m }] },
  });
}

export async function scrobble({ track, startedAt }) {
  if (!String(host.setting("token") || "").trim()) return;
  const m = metaOf(track);
  if (!m) return;
  const listened_at = Math.floor(Date.parse(startedAt) / 1000) || Math.floor(Date.now() / 1000);
  const queue = [...(host.storage.get("queue") || []), { listened_at, track_metadata: m }].slice(-queueMax);
  host.storage.set("queue", queue);
  await flush();
}

let flushing = null;

/// 把队列里的记录按时间顺序成批提交。临时失败时留着下次再发。
/// 提交期间新来的记录只会接在队尾，所以提交完从队头去掉这一批就行。
function flush() {
  flushing ??= (async () => {
    try {
      for (;;) {
        const queue = host.storage.get("queue") || [];
        if (!queue.length) return;
        const batch = queue.slice(0, batchMax);
        try {
          await api("submit-listens", {
            method: "POST",
            body: { listen_type: batch.length === 1 ? "single" : "import", payload: batch },
          });
        } catch (e) {
          // 断网、服务暂时不可用、限流、token 不对：留着下次；
          // 其他错误（数据不对等）丢掉这一批，免得一直卡在队头
          if (retryable(e) || e.code) throw e;
        }
        host.storage.set("queue", (host.storage.get("queue") || []).slice(batch.length));
      }
    } finally {
      flushing = null;
    }
  })();
  return flushing;
}
