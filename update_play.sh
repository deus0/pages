#!/usr/bin/env bash
# pulls the latest zoxel_web_*.zip from zoxel's nightly release into play/ (served at /play/)
# run daily by .forgejo/workflows/play.yml
# needs curl, grep and unzip
set -euo pipefail
cd "$(dirname "$0")"

api="https://codeberg.org/api/v1/repos/deus/zoxel/releases/tags/nightly"
url="$(curl -sf "$api" | grep -o '"browser_download_url":"[^"]*/zoxel_web_[^"]*\.zip"' | head -n1 | cut -d'"' -f4)"
[[ -n "$url" ]] || { echo "no zoxel_web_*.zip in the nightly release" >&2; exit 1; }
echo "latest web build: ${url##*/}"

# only newer builds: the zip's date (zoxel_web_YYYY_MM_DD.zip) against play/version.txt's
date_of() { grep -o '[0-9]\{4\}_[0-9]\{2\}_[0-9]\{2\}' <<< "$1" | tr -d _ || true; }
new="$(date_of "${url##*/}")"
old="$(date_of "$(cat play/version.txt 2>/dev/null || true)")"
if [[ -n "$old" && ! "$new" > "$old" ]]; then
    echo "play/ already has $(cat play/version.txt), nothing newer"
    exit 0
fi

tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
curl -sfL -o "$tmp/web.zip" "$url"
# res/ is already packed into index.data, so only these four are needed
unzip -q -o "$tmp/web.zip" index.html index.js index.wasm index.data -d "$tmp/out"

rm -rf play
mv "$tmp/out" play
echo "${url##*/}" > play/version.txt
ls -l play
