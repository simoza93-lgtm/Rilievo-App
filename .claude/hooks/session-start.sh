#!/bin/bash
set -euo pipefail

# Solo nelle sessioni cloud
if [ "${CLAUDE_CODE_REMOTE:-}" != "true" ]; then
  exit 0
fi

# Ruflo (strumento globale, fuori dal progetto): installa solo se manca
if ! command -v ruflo >/dev/null 2>&1; then
  npm install -g ruflo@latest
fi
