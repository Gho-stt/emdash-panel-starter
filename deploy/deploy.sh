#!/usr/bin/env bash
# Aktualizacja strony na serwerze (wywołuje ją GitHub Actions albo Ty ręcznie z katalogu projektu).
set -euo pipefail
cd "$(dirname "$0")/.."

git pull --ff-only
npm ci --no-audit --no-fund
npm run build
pm2 reload ecosystem.config.cjs --update-env || pm2 start ecosystem.config.cjs
pm2 save
echo "Wdrożono: $(git log -1 --format='%h %s')"
