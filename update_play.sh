#!/usr/bin/env bash
# pulls the latest zoxel_web_*.zip from zoxel's nightly release into play/ (served at /play/)
# needs curl, grep and unzip
set -euo pipefail
cd "$(dirname "$0")"

api="https://codeberg.org/api/v1/repos/deus/zoxel/releases/tags/nightly"
url="$(curl -sf "$api" | grep -o '"browser_download_url":"[^"]*/zoxel_web_[^"]*\.zip"' | head -n1 | cut -d'"' -f4)"
[[ -n "$url" ]] || { echo "no zoxel_web_*.zip in the nightly release" >&2; exit 1; }
echo "latest web build: ${url##*/}"

tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
curl -sfL -o "$tmp/web.zip" "$url"
# res/ is already packed into index.data, so only these four are needed
unzip -q -o "$tmp/web.zip" index.html index.js index.wasm index.data -d "$tmp/out"

rm -rf play
mv "$tmp/out" play
echo "${url##*/}" > play/version.txt
ls -l play
