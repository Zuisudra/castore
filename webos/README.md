# CastOre for LG TV (webOS 5.0+)

Standalone LG webOS `.ipk` package for CastOre — **works without Debrid** by embedding the official Stremio webOS streaming server (`v4.20.17`) as a local Luna JS service (`com.castore.tv.server`).

## Architecture

- **`app/`** — webOS app shell (`com.castore.tv`) with CastOre branding (80×80 icon, 130×130 largeIcon, 1920×1080 splash, `#050914` midnight-navy background). On launch, it starts `luna://com.castore.tv.server/start` and navigates to `http://127.0.0.1:8080/`.
- **`service/`** — Luna JS service (`com.castore.tv.server`, ES5/Node 8.12 compatible):
  - Starts the embedded Stremio streaming server (`server.js`, listening on `127.0.0.1:11470`) for direct P2P/torrent playback without Debrid.
  - Serves the bundled `stremio-web` frontend + `dxbicastore.plugin.js` (including CastOre Liquid Glass UI, CastOre Suggestions, and 5-screen Onboarding Wizard; **no** `dual-subtitles`) + `castore-webos-bridge.js` (localStorage settings shim + LG remote Back/media key handling) on `http://127.0.0.1:8080/`, proxying non-static API requests to `:11470`.
  - Frontend JavaScript is downleveled to `chrome68` via `esbuild` for webOS 5.0 (2020 LG TV) compatibility.

## Compatibility & Caveats

- **Supported TVs:** LG TVs from **2020 onward running webOS 5.0+** (Chromium 68+, Node.js 8.12+). webOS 4.x and earlier (2019 and older) are not supported.
- **No bundled `ffmpeg`:** To stay compact and work across both 32-bit (`armv7l`) and 64-bit (`aarch64`) LG TVs, `ffmpeg` transcoding is not bundled. Pick direct-play streams (MP4/MKV with H.264/HEVC video and AAC/AC3 audio) for smoothest playback.
- **LG Developer Mode timer:** On non-rooted LG TVs, LG's Developer Mode app requires renewing the session timer periodically (1000 hours) or sideloaded apps are removed.

## Building from Source

Requires Node.js 20+, `@webos-tools/cli@3.2.6`, `esbuild`, and Python 3:

```bash
cd webos
./build.sh
```

The verified package is written to `webos/dist/castore-lg-webos.ipk`.
