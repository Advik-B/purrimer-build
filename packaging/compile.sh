#!/usr/bin/env bash
# Compiles the svelte and solid packages that `purrimer package` laid out, then packs every npm package.
# Usage: packaging/compile.sh [packages]   (run `npm ci --prefix packaging` first)
set -euo pipefail

here="$(cd "$(dirname "$0")" && pwd)"
out="$(cd "${1:-packages}" && pwd)"
bin="$here/node_modules/.bin"

if [ -d "$out/npm/purrimer-svelte" ]; then
  (cd "$out/npm/purrimer-svelte" && "$bin/svelte-package" -i src -o dist)
fi

if [ -d "$out/npm/purrimer-solid" ]; then
  # tsc looks for solid-js and @solidjs/web types next to the project.
  ln -sfn "$here/node_modules" "$out/npm/purrimer-solid/node_modules"
  (cd "$out/npm/purrimer-solid" && "$bin/tsc" -p tsconfig.json)
  rm "$out/npm/purrimer-solid/node_modules"
fi

mkdir -p "$out/tarballs"
for pkg in "$out"/npm/*/; do
  (cd "$pkg" && npm pack --silent --pack-destination "$out/tarballs" >/dev/null)
done
ls "$out/tarballs"
