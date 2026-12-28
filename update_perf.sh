#!/usr/bin/env bash
# pulls the engine's perf numbers (github's perf release, made each night by its perf workflow) into perf/
#   served at /perf/: index.html shows them
# run by .forgejo/workflows/update.yml
# needs curl and grep
set -euo pipefail
cd "$(dirname "$0")"

base="https://github.com/deus0/zox/releases/download/perf"
files=(meta.json history.tsv)

tmp="$(mktemp -d)"
trap 'rm -f -- "$tmp"/meta.json "$tmp"/history.tsv; rmdir -- "$tmp"' EXIT
if ! curl -sfL -o "$tmp/meta.json" "$base/meta.json"; then
    echo "no perf numbers yet (github's perf release)"
    exit 0
fi

# only newer numbers: the run's date in meta.json against the one here
date_of() { grep -o '"date":"[^"]*"' "$1" 2>/dev/null | cut -d'"' -f4 || true; }
new="$(date_of "$tmp/meta.json")"
old="$(date_of perf/meta.json)"
if [[ -n "$old" && ! "$new" > "$old" ]]; then
    echo "perf/ already has the numbers of $old, nothing newer"
    exit 0
fi

# every file or none: a missing one (a report half published, an empty history) keeps perf/ as it is
for file in "${files[@]:1}"; do
    if ! curl -sfL -o "$tmp/$file" "$base/$file"; then
        echo "the perf release has no $file, perf/ kept as it is"
        exit 0
    fi
done
mkdir -p perf
for file in "${files[@]}"; do
    mv "$tmp/$file" "perf/$file"
done
echo "perf/ has the numbers of $new"
