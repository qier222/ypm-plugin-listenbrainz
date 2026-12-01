# ListenBrainz for YesPlayMusic

English · [简体中文](README.zh-CN.md)

Official ListenBrainz plugin for [YesPlayMusic](https://github.com/qier222/YesPlayMusic) 3.1+: scrobbles what you listen to to [ListenBrainz](https://listenbrainz.org), or to a self-hosted server with a ListenBrainz-compatible API such as [Koito](https://koito.io) or [Maloja](https://github.com/krateng/maloja). It provides no music of its own; tracks from your local library and from any other plugin are scrobbled.

ListenBrainz is free and open source, run by the non-profit MetaBrainz Foundation.

## Install and set up

1. Open YesPlayMusic → **Settings → Plugins → Official Plugins** and install **ListenBrainz**, or paste `github.com/qier222/ypm-plugin-listenbrainz` into **Install Plugin**.
2. In **Settings → Plugins → ListenBrainz → ⋯ → Plugin Settings…**, fill in the **User token**:
   - ListenBrainz: copy it from your [settings page](https://listenbrainz.org/settings/).
   - Koito: the key under Settings → API Keys.
   - Maloja: any API key from `apikeys.yml` or the web interface.
3. For a self-hosted server, also fill in the **Server address** (leave it blank for ListenBrainz):
   - Koito: `http://your-host:4110/apis/listenbrainz`
   - Maloja: `http://your-host:42010/apis/listenbrainz`

## When it scrobbles

- When a track starts, it updates "Now playing".
- After you have actually listened to half the track or 4 minutes, whichever comes first, it scrobbles once. Tracks shorter than 30 seconds are skipped, and time skipped by seeking doesn't count.
- If you're offline or the server is temporarily unavailable, scrobbles are kept locally and sent with the next one (up to 1000).

## License

[MIT](LICENSE)
