#!/usr/bin/env bash
# Source this from the repository root. No secrets are loaded.
if [ ! -f "$PWD/realm/gnomod.toml" ]; then
  printf 'Source scripts/env.sh from the TinyTrace repository root.\n' >&2
  return 1
fi
TINYTRACE_ROOT="$PWD"
export GNOROOT="${GNOROOT:-$TINYTRACE_ROOT/.tools/gno-1.9.0}"
export PATH="$TINYTRACE_ROOT/.tools/bin:$PATH"
export OPENSSL_CONF="${OPENSSL_CONF:-/dev/null}"
