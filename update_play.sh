#!/usr/bin/env bash
# pulls each game's latest web build, <game>_web_*.zip of its nightly release on github (its own repo's, else zoxel's),
#   into play/<game>/ (served there)
#   the games are games.js's, one with no web build yet, or nothing newer, is kept as it is
# run by .forgejo/workflows/update.yml
# needs curl, grep and unzip
set -euo pipefail
cd "$(dirname "$0")"

tmp="$(mktemp -d)"
trap 'rm -r "$tmp"' EXIT
date_of() { grep -o '[0-9]\{4\}_[0-9]\{2\}_[0-9]\{2\}' <<< "$1" | tail -n1 | tr -d _ || true; }

# a repo's releases, asked for once
declare -A releases

for game in $(grep -o "id: '[a-z_0-9]*'" games.js | cut -d"'" -f2); do
    repo="$(grep "id: '${game}'" games.js | grep -o "repo: '[a-z_0-9]*'" | cut -d"'" -f2 || true)"
    repo="${repo:-zoxel}"
    if [[ -z "${releases[$repo]:-}" ]] && ! releases[$repo]="$(curl -sfL "https://api.github.com/repos/deus0/${repo}/releases?per_page=100")"; then
        echo "$game: ${repo}'s releases on github can't be read"
        continue
    fi
    tag="${game}-nightly"
    [[ "$game" == zoxel ]] && tag="nightly"
    url="$(grep -o "https://[^\"]*/download/${tag}/${game}_web_[^\"]*\.zip" <<< "${releases[$repo]}" | sort | tail -n1 || true)"
    if [[ -z "$url" ]]; then
        echo "$game: no web build in its nightly"
        continue
    fi
    # only newer builds: the zip's date (<game>_web_YYYY_MM_DD.zip) against version.txt's
    new="$(date_of "${url##*/}")"
    old="$(date_of "$(cat "play/$game/version.txt" 2>/dev/null || true)")"
    if [[ -n "$old" && ! "$new" > "$old" ]]; then
        echo "$game: already has $(cat "play/$game/version.txt")"
        continue
    fi
    # res/ is already packed into index.data, so only these four are needed. A failed one keeps what's there
    if ! curl -sfL -o "$tmp/$game.zip" "$url" ||
        ! unzip -q -o "$tmp/$game.zip" index.html index.js index.wasm index.data -d "$tmp/$game"; then
        echo "$game: ${url##*/} can't be fetched"
        continue
    fi
    mkdir -p "play/$game"
    mv "$tmp/$game"/index.* "play/$game/"
    echo "${url##*/}" > "play/$game/version.txt"
    echo "$game: now ${url##*/}"
done
