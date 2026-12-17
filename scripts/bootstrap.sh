#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
GNO_VERSION=v1.9.0
NODE_VERSION=v24.24.0
case "$(uname -s)" in Darwin) os=darwin;; Linux) os=linux;; *) echo 'Use the official Gno installer on this OS.' >&2; exit 1;; esac
case "$(uname -m)" in arm64|aarch64) arch=arm64; node_arch=arm64;; x86_64) arch=amd64; node_arch=x64;; *) echo 'Unsupported CPU' >&2; exit 1;; esac
mkdir -p .tools/bin .cache .local
checksum() {
  if command -v sha256sum >/dev/null; then sha256sum "$1" | cut -d ' ' -f 1; else shasum -a 256 "$1" | cut -d ' ' -f 1; fi
}
curl -fsSL "https://github.com/gnolang/gno/releases/download/$GNO_VERSION/CHECKSUMS.txt" -o .tools/CHECKSUMS.txt
for tool in gno gnokey gnodev; do
  asset="${tool}_${os}_${arch}"
  expected="$(awk -v name="$asset" '$2 == name {print $1}' .tools/CHECKSUMS.txt)"
  test -n "$expected"
  if [ ! -f ".tools/bin/$tool" ] || [ "$(checksum ".tools/bin/$tool")" != "$expected" ]; then
    curl -fsSL "https://github.com/gnolang/gno/releases/download/$GNO_VERSION/$asset" -o ".tools/bin/$tool"
  fi
  test "$(checksum ".tools/bin/$tool")" = "$expected"
  chmod +x ".tools/bin/$tool"
done
if [ ! -d .tools/gno-1.9.0 ]; then
  curl -fsSL "https://codeload.github.com/gnolang/gno/tar.gz/refs/tags/$GNO_VERSION" -o .tools/gno.tar.gz
  tar -xzf .tools/gno.tar.gz -C .tools
fi
node_dir="node-${NODE_VERSION}-${os}-${node_arch}"
if [ ! -d ".tools/$node_dir" ]; then
  curl -fsSL "https://nodejs.org/dist/$NODE_VERSION/SHASUMS256.txt" -o .tools/NODE_CHECKSUMS.txt
  curl -fsSL "https://nodejs.org/dist/$NODE_VERSION/$node_dir.tar.gz" -o .tools/node.tar.gz
  expected="$(awk -v name="$node_dir.tar.gz" '$2 == name {print $1}' .tools/NODE_CHECKSUMS.txt)"
  test -n "$expected"
  test "$(checksum .tools/node.tar.gz)" = "$expected"
  tar -xzf .tools/node.tar.gz -C .tools
fi
ln -sfn "../$node_dir/bin/node" .tools/bin/node
ln -sfn "../$node_dir/bin/npm" .tools/bin/npm
printf 'Ready. Run: source scripts/env.sh\n'
GNOROOT="$PWD/.tools/gno-1.9.0" .tools/bin/gno version
OPENSSL_CONF=/dev/null .tools/bin/node --version
