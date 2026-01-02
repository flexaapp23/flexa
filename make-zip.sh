#!/usr/bin/env bash
set -euo pipefail
ZIPNAME="lmarena-proxy-$(date +%Y%m%d%H%M%S).zip"
FILES=(server docker-compose.yml bridge README-LMARENA.md bootstrap.sh users.example.json)
# make sure we're in repo root
cd "$(dirname "$0")"
zip -r "$ZIPNAME" ${FILES[*]}

echo "Created $ZIPNAME"