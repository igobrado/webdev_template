#!/usr/bin/env bash
# Vraća zadanu verziju (image mora još postojati na serveru): make rollback TAG=<tag>
set -euo pipefail
# shellcheck source=lib.sh
source "$(dirname "$0")/lib.sh"
require_host
TAG="${1:-}"
[ -n "$TAG" ] || die "Zadaj tag: make rollback TAG=<tag>  (popis: ssh $DEPLOY_USER@$DEPLOY_HOST docker image ls $IMAGE)"
remote "docker image inspect '$IMAGE:$TAG' >/dev/null 2>&1" || die "Image $IMAGE:$TAG ne postoji na serveru."
log "Vraćam verziju $TAG"
remote_compose "$TAG" "up -d --remove-orphans"
remote "echo '$TAG' > '$REMOTE_DIR/.current-tag'"
log "Gotovo. Provjeri: make prod-ps"
