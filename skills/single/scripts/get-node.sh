#!/bin/sh
# Make Node 24 available for Single on macOS or Linux, without admin rights.
#
#   sh get-node.sh
#
# If the system Node is already 24 or newer, it is used and nothing is downloaded.
# Otherwise the official Node 24 build is downloaded from nodejs.org, checked against
# nodejs.org's SHA-256 checksums, and unpacked into ~/.single/node (nothing system-wide).
# The last line printed is always:  NODE_BIN=<folder to put first on PATH>
#
# Behind a company mirror of nodejs.org/dist, set SINGLE_NODE_MIRROR to its URL.
set -eu

MAJOR=24
MIRROR="${SINGLE_NODE_MIRROR:-https://nodejs.org/dist}"
DEST="$HOME/.single/node"

fail() {
  echo "✖ $*" >&2
  exit 1
}

# Prints the major version of the given node, or 0 if it can't tell (broken shim, no output).
major_of() {
  major="$("$1" -p 'process.versions.node.split(".")[0]' 2>/dev/null || true)"
  case "$major" in
    '' | *[!0-9]*) echo 0 ;;
    *) echo "$major" ;;
  esac
}

if command -v node >/dev/null 2>&1 && [ "$(major_of node)" -ge "$MAJOR" ]; then
  echo "✔ System Node $(node -v) is new enough."
  echo "NODE_BIN=$(dirname "$(command -v node)")"
  exit 0
fi
if [ -x "$DEST/bin/node" ] && [ "$(major_of "$DEST/bin/node")" -ge "$MAJOR" ]; then
  echo "✔ Portable Node $("$DEST/bin/node" -v) is already installed."
  echo "NODE_BIN=$DEST/bin"
  exit 0
fi

case "$(uname -s)" in
  Linux) os=linux ;;
  Darwin) os=darwin ;;
  *) fail "Unsupported system $(uname -s). On Windows use get-node.ps1." ;;
esac
case "$(uname -m)" in
  x86_64 | amd64) arch=x64 ;;
  arm64 | aarch64) arch=arm64 ;;
  *) fail "Unsupported processor $(uname -m). Install Node $MAJOR from https://nodejs.org instead." ;;
esac
if [ "$os" = linux ] && ldd --version 2>&1 | grep -qi musl; then
  fail "This Linux uses musl (e.g. Alpine); nodejs.org has no official build for it. Install Node $MAJOR with the system package manager."
fi

if command -v sha256sum >/dev/null 2>&1; then
  sha256() { sha256sum "$1" | cut -d' ' -f1; }
elif command -v shasum >/dev/null 2>&1; then
  sha256() { shasum -a 256 "$1" | cut -d' ' -f1; }
else
  fail "Neither sha256sum nor shasum is available to verify the download."
fi
command -v curl >/dev/null 2>&1 || fail "curl is required to download Node."

tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT

# The checksum list of the newest 24.x release also tells us its exact file name.
sums_url="$MIRROR/latest-v$MAJOR.x/SHASUMS256.txt"
curl -fsSL "$sums_url" -o "$tmp/SHASUMS256.txt" ||
  fail "Could not download $sums_url. Behind a company proxy, set HTTPS_PROXY (or SINGLE_NODE_MIRROR) and retry."
line="$(grep " node-v$MAJOR\.[0-9.]*-$os-$arch\.tar\.gz\$" "$tmp/SHASUMS256.txt" | head -n 1)"
[ -n "$line" ] || fail "No Node $MAJOR build for $os-$arch in $sums_url."
expected="${line%% *}"
file="${line##* }"
version="${file#node-}"
version="${version%%-*}"

echo "Downloading Node $version ($os-$arch)…"
curl -fsSL "$MIRROR/$version/$file" -o "$tmp/$file" || fail "Could not download $MIRROR/$version/$file."
[ "$(sha256 "$tmp/$file")" = "$expected" ] || fail "Checksum mismatch for $file: the download is corrupt or was tampered with. Nothing was installed."

mkdir -p "$tmp/unpacked"
tar -xzf "$tmp/$file" -C "$tmp/unpacked"
mkdir -p "$(dirname "$DEST")"
rm -rf "$DEST"
mv "$tmp/unpacked/${file%.tar.gz}" "$DEST"

echo "✔ Installed Node $("$DEST/bin/node" -v) in $DEST (only for this user)."
echo "NODE_BIN=$DEST/bin"
