# ListenBrainz for YesPlayMusic

[English](README.md) · 简体中文

[YesPlayMusic](https://github.com/qier222/YesPlayMusic) 3.1+ 官方 ListenBrainz 插件：把听过的歌记到 [ListenBrainz](https://listenbrainz.org)，也可以记到 [Koito](https://koito.io)、[Maloja](https://github.com/krateng/maloja) 这类兼容 ListenBrainz API 的自建服务。不提供音乐，本地音乐和其他插件里的歌都会上报。

ListenBrainz 由非营利的 MetaBrainz 基金会运营，开源、免费。

## 安装和设置

1. 打开 YesPlayMusic → **设置 → 插件 → 官方插件**，安装 **ListenBrainz**；或者在 **安装插件** 里粘贴 `github.com/qier222/ypm-plugin-listenbrainz`。
2. 在 **设置 → 插件 → ListenBrainz → ⋯ → 插件设置…** 里填写 **User token**：
   - ListenBrainz：在 [设置页](https://listenbrainz.org/settings/) 复制。
   - Koito：设置 → API Keys 里的 key。
   - Maloja：`apikeys.yml` 或网页界面里的任意一个 API key。
3. 用自建服务时再填 **服务器地址**（留空就是 ListenBrainz）：
   - Koito：`http://你的地址:4110/apis/listenbrainz`
   - Maloja：`http://你的地址:42010/apis/listenbrainz`

## 什么时候上报

- 开始播放时更新「正在听」。
- 实际听了一半或 4 分钟（先到哪个算哪个）时记一次；短于 30 秒的歌不记，拖进度条跳过的部分不算。
- 断网或服务暂时不可用时，记录先存在本地，下次上报时一起补上（最多 1000 条）。

## 协议

[MIT](LICENSE)
