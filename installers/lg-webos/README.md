# CastOre for LG TV (webOS 5.0+)

Download: [`castore-lg-webos.ipk`](https://github.com/Zuisudra/castore/releases/latest/download/castore-lg-webos.ipk)

> **Important:** LG webOS does **not** allow installing `.ipk` files directly from a USB drive or from the TV's web browser. Installation is done from a Windows/macOS/Linux PC over your home Wi-Fi using **webOS Dev Manager** and LG's **Developer Mode** app.

## Requirements

- LG Smart TV from **2020 or newer** running **webOS 5.0+**
- Works **without Debrid** (includes the embedded Stremio P2P streaming server)
- A computer on the **same Wi-Fi / local network** as the TV

## Installation Steps

1. **On your LG TV:** Open the **LG Content Store (Apps)**, search for **Developer Mode**, and install it.
2. Open **Developer Mode**, sign in with an LG Developer account (free at [webostv.developer.lge.com](https://webostv.developer.lge.com/)), turn **Dev Mode Status** ON (TV will reboot), then open Developer Mode again and turn **Key Server** ON. Note the **IP Address** and **Passphrase** shown on screen.
3. **On your Windows PC:** Download and install **webOS Dev Manager** from [github.com/webosbrew/dev-manager-desktop/releases](https://github.com/webosbrew/dev-manager-desktop/releases).
4. In **webOS Dev Manager**, click **+ Add Device** -> enter your TV's IP address, set authentication to **Developer Mode**, and enter the **Passphrase** from the TV.
5. Download [`castore-lg-webos.ipk`](https://github.com/Zuisudra/castore/releases/latest/download/castore-lg-webos.ipk), click **Install** in webOS Dev Manager, and select the `.ipk` file.
6. Launch **CastOre** from the TV's home screen.

## Notes

- **Direct-play codecs preferred:** `ffmpeg` transcoding is not bundled on TV, so prefer standard MP4/MKV streams (H.264/HEVC + AAC/AC3).
- **Developer Mode session renewal:** Open the Developer Mode app on the TV and click **Extend** before the 1000-hour timer expires so LG does not remove sideloaded apps.
