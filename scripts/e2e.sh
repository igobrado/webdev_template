#!/usr/bin/env bash
# Playwright testovi (app/e2e) u službenom imageu protiv dev stacka.
# Preduvjeti: `make dev` i `make seed`. Argumenti idu Playwrightu: make e2e ARGS="-g kontakt".
set -euo pipefail
cd "$(dirname "$0")/.."

VERSION=1.58.2
value() { sed -n "s/^$1=//p" "$2" | tail -n 1; }
PROJECT_NAME="$(value PROJECT_NAME project.env)"
export BASE_URL="${BASE_URL:-http://localhost:$(value APP_PORT .env)}"
export MAILPIT_URL="${MAILPIT_URL:-http://localhost:$(value MAILPIT_PORT .env)}"
ADMIN_EMAIL="$(value SEED_ADMIN_EMAIL .env)"; ADMIN_PASSWORD="$(value SEED_ADMIN_PASSWORD .env)"
EDITOR_EMAIL="$(value SEED_EDITOR_EMAIL .env)"; EDITOR_PASSWORD="$(value SEED_EDITOR_PASSWORD .env)"
export ADMIN_EMAIL ADMIN_PASSWORD EDITOR_EMAIL EDITOR_PASSWORD

# host mreža: Next dev blokira skripte s tuđih adresa (http://app:3000), a localhost radi
docker run --rm --network host --ipc=host \
  -e BASE_URL -e MAILPIT_URL -e ADMIN_EMAIL -e ADMIN_PASSWORD -e EDITOR_EMAIL -e EDITOR_PASSWORD \
  -v "$PWD/app/e2e":/work/e2e:ro \
  -v "$PWD/app/playwright.config.ts":/work/playwright.config.ts:ro \
  -v "$PROJECT_NAME-e2e-node":/work/node_modules \
  -w /work "mcr.microsoft.com/playwright:v${VERSION}-noble" \
  sh -c 'npm init -y >/dev/null && npm i --silent --no-audit --no-fund "@playwright/test@$0" @axe-core/playwright@4 && exec npx playwright test "$@"' "$VERSION" "$@"
