#!/usr/bin/env bash
# pulls zoxel's latest test results (github's tests release, made by each master run's report job) into tests/
#   served at /tests/: index.html shows them, badge.json and slow.json are shields.io's endpoint badges (zoxel's readme)
# run by .forgejo/workflows/update.yml
# needs curl and grep
set -euo pipefail
cd "$(dirname "$0")"

base="https://github.com/deus0/zoxel/releases/download/tests"
files=(meta.json badge.json slow.json results.tsv)

tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
if ! curl -sfL -o "$tmp/meta.json" "$base/meta.json"; then
    echo "no test results yet (github's tests release)"
    exit 0
fi

# only newer results: the run's date in meta.json against the one here
date_of() { grep -o '"date":"[^"]*"' "$1" 2>/dev/null | cut -d'"' -f4 || true; }
new="$(date_of "$tmp/meta.json")"
old="$(date_of tests/meta.json)"
if [[ -n "$old" && ! "$new" > "$old" ]]; then
    echo "tests/ already has the results of $old, nothing newer"
    exit 0
fi

for file in "${files[@]:1}"; do
    curl -sfL -o "$tmp/$file" "$base/$file"
done
mkdir -p tests
for file in "${files[@]}"; do
    mv "$tmp/$file" "tests/$file"
done
echo "tests/ has the results of $new"
