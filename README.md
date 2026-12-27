# CastOre

A Liquid Glass streaming experience for your Stremio addons — packaged for **Desktop** (Windows, macOS, Linux) and **Android** (Android TV / Google TV / Fire TV + Android Mobile).

> **Installers by Platform:** Browse the organized [**`installers/`**](installers/README.md) directory ([Windows](installers/windows/README.md) · [macOS](installers/macos/README.md) · [Linux](installers/linux/README.md) · [Android TV](installers/android-tv/README.md) · [Android Mobile](installers/android-mobile/README.md) · [LG TV (webOS)](installers/lg-webos/README.md)) or go directly to the [Latest Release](https://github.com/Zuisudra/castore/releases/latest).

## Highlights

- **Liquid Glass UI** — sleek dark-navy & glass interface built directly into the core plugin.
- **5-Screen Onboarding Wizard** — minimalist first-run setup (Desktop & TV D-pad friendly), relaunchable anytime from Settings.
- **Curated 13-Addon Preset & HebSync Priority** — streamlined setup with Hebrew subtitle prioritization.
- **Built-in CastOre Suggestions** — recommendations integrated directly into the core plugin.
- **Desktop Dual Subtitles** — display two subtitle tracks simultaneously on Windows, macOS, and Linux (bundled on Desktop only).
- **Native Playback** — bundled `mpv` on Windows and native Media3 / ExoPlayer on Android TV & Mobile.

## Downloads

Prebuilt installers and APKs are published on the [Releases](https://github.com/Zuisudra/castore/releases/latest) page:

| Platform | Files |
| --- | --- |
| **Windows** | `CastOre-Setup-x64.exe`, `CastOre-portable-x64.exe` |
| **macOS** | `CastOre-mac-arm64.dmg`, `CastOre-mac-x64.dmg` |
| **Linux** | `CastOre-linux-x86_64.AppImage`, `CastOre-linux-amd64.deb`, `CastOre-linux-arm64.AppImage`, `CastOre-linux-arm64.deb` |
| **Android TV / Fire TV** | `castore-tv.apk` |
| **Android Mobile** | `castore-mobile.apk` |
| **LG TV (webOS 5.0+)** | `castore-lg-webos.ipk` |

## Building from Source

### Desktop (`app/`)

```bash
cd app
npm ci
npm run build:linux:x64   # or build:win:x64, build:mac:arm64, build:mac:x64, build:linux:arm64
```

### Android TV & Mobile (`tv/`)

```bash
cd tv
./gradlew assembleTvRelease assembleMobileRelease --no-daemon
```

Release APKs require a signing keystore configured via `tv/keystore.properties` or CI secrets (`CASTORE_ANDROID_KEYSTORE_B64`, `CASTORE_ANDROID_KEYSTORE_PASSWORD`, and optional `CASTORE_ANDROID_KEY_ALIAS`).

## Credits & Attribution

CastOre is an open-source visual skin, curated preset, onboarding experience, and packaging bundle built on top of legitimate community-built software:

- **[Stremio](https://www.stremio.com/)** — media center platform and addon ecosystem.
- **[Stremio Enhanced](https://github.com/REVENGE977/stremio-enhanced)** by **REVENGE977** — Electron desktop shell and plugin API, plus the bundled **Dual Subtitles** desktop plugin.
- **[dxbi-stremio](https://github.com/notdxbi/dxbi-stremio)** by **notdxbi** — core plugin engine, desktop shell enhancements, and Android TV / Mobile native player apps (GPL-3.0-or-later).
- **[mpv](https://mpv.io/)** — Windows video playback engine (GPLv2+).
- **[Anime4K](https://github.com/bloc97/Anime4K)** — upscaling shaders (MIT, see `LICENSE-ANIME4K`).

## License

CastOre is free software licensed under the **GNU General Public License v3.0 or later (`GPL-3.0-or-later`)**. See [LICENSE](LICENSE) and [NOTICE.md](NOTICE.md) for full details.
