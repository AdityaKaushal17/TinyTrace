#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
source scripts/env.sh
# This chain and the public integration key are disposable and local only.
gnodev -home "$TINYTRACE_ROOT/.local/dev" -C realm -no-watch &
chain_pid=$!
trap 'kill "$chain_pid" 2>/dev/null || true' EXIT
node scripts/serve.mjs
