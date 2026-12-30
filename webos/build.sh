#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
APP_DIR="$SCRIPT_DIR/app"
SVC_DIR="$SCRIPT_DIR/service"
WWW_DIR="$SVC_DIR/www"
DIST_DIR="$SCRIPT_DIR/dist"

SERVER_VERSION="${SERVER_VERSION:-4.20.17}"
STREMIO_WEB_TAG="${STREMIO_WEB_TAG:-v6.3.2}"
SERVER_URL="https://dl.strem.io/server/v${SERVER_VERSION}/webos/server.js"
STREMIO_WEB_URL="https://github.com/Stremio/stremio-web/releases/download/${STREMIO_WEB_TAG}/stremio-web.zip"

ARES_PACKAGE="${ARES_PACKAGE:-$(command -v ares-package || echo /tmp/webos-tools/node_modules/.bin/ares-package)}"
ESBUILD="${ESBUILD:-$(command -v esbuild || echo /tmp/webos-tools/node_modules/.bin/esbuild)}"

if [[ ! -x "$ARES_PACKAGE" ]]; then
  echo "ERROR: ares-package (@webos-tools/cli) not found. Install with: npm i -g @webos-tools/cli@3.2.6" >&2
  exit 1
fi
if [[ ! -x "$ESBUILD" ]]; then
  echo "ERROR: esbuild not found. Install with: npm i -g esbuild" >&2
  exit 1
fi

echo "==> [1/6] Ensuring Stremio webOS streaming server v${SERVER_VERSION}..."
if [[ ! -f "$SVC_DIR/server.js" ]]; then
  if [[ -f /tmp/stremio-webos-server.js ]]; then
    cp /tmp/stremio-webos-server.js "$SVC_DIR/server.js"
  else
    curl -fsSL "$SERVER_URL" -o "$SVC_DIR/server.js"
  fi
fi

echo "==> [2/6] Preparing stremio-web ${STREMIO_WEB_TAG} frontend..."
TMP_WEB="/tmp/castore-stremio-web-build"
rm -rf "$TMP_WEB" "$WWW_DIR"
mkdir -p "$TMP_WEB" "$WWW_DIR"

if [[ -d /tmp/stremio-web/dist/build ]]; then
  cp -a /tmp/stremio-web/dist/build/. "$WWW_DIR/"
else
  curl -fsSL "$STREMIO_WEB_URL" -o "$TMP_WEB/stremio-web.zip"
  unzip -q "$TMP_WEB/stremio-web.zip" -d "$TMP_WEB"
  cp -a "$TMP_WEB/build/." "$WWW_DIR/"
fi
rm -rf "$TMP_WEB"

# Strip source maps, Apple splash screens, screenshots, and service-worker/workbox files not needed on LG TV
find "$WWW_DIR" -name '*.map' -delete
rm -rf "$WWW_DIR/images/splash" "$WWW_DIR/screenshots" "$WWW_DIR/service-worker.js" "$WWW_DIR/workbox-"*.js

echo "==> [3/6] Injecting CastOre plugin (with CastOre Suggestions, NO dual-subtitles) & webOS bridge..."
cp "$SVC_DIR/castore-webos-bridge.js" "$WWW_DIR/castore-webos-bridge.js"
cp "$SVC_DIR/castore-webos-codecs.js" "$WWW_DIR/castore-webos-codecs.js"
cp "$REPO_ROOT/dxbi.plugin.js" "$WWW_DIR/dxbicastore.plugin.js"

echo "==> [4/6] Downleveling frontend JS to Chromium 68 (webOS 5.0+ compatibility)..."
"$ESBUILD" "$WWW_DIR/castore-webos-codecs.js" --target=chrome68 --allow-overwrite --outfile="$WWW_DIR/castore-webos-codecs.js"
"$ESBUILD" "$WWW_DIR/dxbicastore.plugin.js" --target=chrome68 --allow-overwrite --outfile="$WWW_DIR/dxbicastore.plugin.js"
for jsf in "$WWW_DIR"/*/scripts/*.js; do
  "$ESBUILD" "$jsf" --target=chrome68 --allow-overwrite --outfile="$jsf"
done

echo "==> [5/6] Patching service/www/index.html for CastOre on LG webOS..."
node - "$WWW_DIR/index.html" <<'NODE'
const fs = require("fs");
const idxPath = process.argv[2];
let html = fs.readFileSync(idxPath, "utf8");

// Remove Apple startup splash links and external Google Cast / Apple ID scripts
html = html.replace(/<link rel="apple-touch-startup-image"[^>]*>/g, "");
html = html.replace(/<script[^>]*cast_sender\.js[^>]*><\/script>/g, "");
html = html.replace(/<script[^>]*appleid\.auth\.js[^>]*><\/script>/g, "");

// CastOre title and dark-navy theme color
html = html.replace(/<title>[^<]*<\/title>/, "<title>CastOre</title>");
html = html.replace(/content="#2a2843"/g, 'content="#050914"');

// Inject webOS bridge before main.js and dxbicastore.plugin.js after main.js
if (!html.includes("castore-webos-bridge.js")) {
  html = html.replace(
    /<script src="([^"]*scripts\/main\.js)"><\/script>/,
    '<script src="castore-webos-bridge.js"></script><script src="castore-webos-codecs.js" defer></script><script src="$1"></script><script src="dxbicastore.plugin.js" defer></script>'
  );
}

fs.writeFileSync(idxPath, html, "utf8");
NODE

echo "==> [6/6] Packaging .ipk with @webos-tools/cli and verifying..."
rm -rf "$DIST_DIR"
mkdir -p "$DIST_DIR"
"$ARES_PACKAGE" --no-minify "$APP_DIR" "$SVC_DIR" -o "$DIST_DIR"

RAW_IPK="$(ls "$DIST_DIR"/com.castore.tv_*.ipk | head -n 1)"
OUT_IPK="$DIST_DIR/castore-lg-webos.ipk"
mv "$RAW_IPK" "$OUT_IPK"

python3 "$SCRIPT_DIR/scripts/check-ipk.py" "$OUT_IPK"
ls -lh "$OUT_IPK"
echo "==> Done: $OUT_IPK"
