#!/usr/bin/env bash
# Objava: build image → prijenos preko ssh-a (bez registryja) → compose up → provjera zdravlja.
# Ako nova verzija ne postane zdrava, automatski se vraća prethodna.
# Zastavice: FORCE=1 (dopusti neciščen git), HEALTH_URL (zadano SITE_URL iz .env.production), CURL_OPTS, SKIP_BUILD=1.
set -euo pipefail
# shellcheck source=lib.sh
source "$(dirname "$0")/lib.sh"
require_host

if [ "${FORCE:-}" != "1" ] && [ -n "$(git status --porcelain)" ]; then
  die "Git ima nepospremljenih izmjena. Commitaj ih ili pokreni s FORCE=1."
fi
TAG="${TAG:-$(git rev-parse --short HEAD)}"
HEALTH_URL="${HEALTH_URL:-$(file_value SITE_URL .env.production)}"
PREVIOUS="$(current_tag)"
log "Deploy $TAG na $DEPLOY_USER@$DEPLOY_HOST (prethodna verzija: ${PREVIOUS:-nema})"

remote "test -f '$REMOTE_DIR/.env'" || die "Na serveru nema $REMOTE_DIR/.env. Pokreni: make deploy-env"

log "1/5 build"
if [ "${SKIP_BUILD:-}" = "1" ]; then
  docker image inspect "$IMAGE:$TAG" >/dev/null 2>&1 || die "SKIP_BUILD=1, ali lokalno nema $IMAGE:$TAG"
else
  make build TAG="$TAG"
fi

log "2/5 prijenos imagea"
docker save "$IMAGE:$TAG" | gzip | remote "gunzip | docker load"

log "3/5 datoteke infra/"
remote "mkdir -p '$REMOTE_DIR/infra' '$REMOTE_DIR/backups' '$REMOTE_DIR/logs'"
# --inplace: Caddyfile je bind mount jedne datoteke; novi inode bi ostao nevidljiv containeru
rsync -az -e "$(rsync_rsh)" --inplace --delete infra/ "$DEPLOY_USER@$DEPLOY_HOST:$REMOTE_DIR/infra/"

log "4/5 pokretanje"
remote_compose "$TAG" "up -d --build --remove-orphans"
remote_compose "$TAG" "exec -T caddy caddy reload --config /etc/caddy/Caddyfile --force" >/dev/null 2>&1 || true

rollback() {
  if [ -n "$PREVIOUS" ]; then
    log "VRAĆAM prethodnu verziju $PREVIOUS"
    remote_compose "$PREVIOUS" "up -d --remove-orphans" || true
  fi
}

log "5/5 čekam da app postane zdrav (do 90 s)"
healthy=0
for _ in $(seq 1 45); do
  if [ "$(app_health "$TAG")" = "healthy" ]; then healthy=1; break; fi
  sleep 2
done
if [ "$healthy" != "1" ]; then
  remote_compose "$TAG" "logs --tail=100 app" || true
  rollback
  die "Verzija $TAG nije postala zdrava."
fi
if [ -n "$HEALTH_URL" ]; then
  # shellcheck disable=SC2086
  if ! curl -fsS --max-time 30 ${CURL_OPTS:-} -o /dev/null "$HEALTH_URL/"; then
    rollback
    die "$HEALTH_URL ne odgovara; vraćena prethodna verzija."
  fi
fi

remote "echo '$TAG' > '$REMOTE_DIR/.current-tag'"
log "Deploy $TAG gotov."
