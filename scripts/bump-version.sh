#!/bin/bash
# bump-version.sh — Set one version in the frontend and the backend, lock files included
# Usage: ./scripts/bump-version.sh 0.2.0
#
# colossus-legal's script, plus the two lock files: the backend builds with
# `cargo build --locked` (Dockerfile, CI), so Cargo.lock must carry the same
# version as Cargo.toml in the tagged commit.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)" || exit 1

if [ $# -ne 1 ]; then
  echo "Usage: $0 <version>"
  exit 1
fi

VERSION="${1#v}"

# Frontend: package.json and package-lock.json (root and packages[""])
jq --arg v "$VERSION" '.version = $v' frontend/package.json > frontend/package.json.tmp
mv frontend/package.json.tmp frontend/package.json
jq --arg v "$VERSION" '.version = $v | .packages[""].version = $v' frontend/package-lock.json > frontend/package-lock.json.tmp
mv frontend/package-lock.json.tmp frontend/package-lock.json

# Backend: the first version line of Cargo.toml, and this package's entry in Cargo.lock
sed -i "0,/^version = \".*\"/s//version = \"$VERSION\"/" backend/Cargo.toml
PKG=$(grep -m1 '^name = ' backend/Cargo.toml | cut -d'"' -f2)
sed -i "/^name = \"$PKG\"$/{n;s/^version = \".*\"/version = \"$VERSION\"/}" backend/Cargo.lock

# Verify
FE=$(jq -r .version frontend/package.json)
FL=$(jq -r '.version + " " + .packages[""].version' frontend/package-lock.json)
BE=$(grep -m1 '^version' backend/Cargo.toml | cut -d'"' -f2)
BL=$(grep -A1 "^name = \"$PKG\"$" backend/Cargo.lock | sed -n 's/^version = "\(.*\)"/\1/p')

echo "Frontend:      $FE"
echo "Frontend lock: $FL"
echo "Backend:       $BE"
echo "Backend lock:  $BL"

if [ "$FE" != "$VERSION" ] || [ "$FL" != "$VERSION $VERSION" ] || [ "$BE" != "$VERSION" ] || [ "$BL" != "$VERSION" ]; then
  echo "ERROR: Version mismatch! Expected $VERSION"
  exit 1
fi

echo "All set to $VERSION"
