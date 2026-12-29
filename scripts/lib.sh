#!/usr/bin/env bash
# Zajednički dio skripti za server: konfiguracija, ssh i compose. Uključuje se s `source "$(dirname "$0")/lib.sh"`.

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT" || exit 1

# čita se kao tekst, ne kao shell kod (lozinke smiju imati posebne znakove)
file_value() { [ -f "$2" ] && sed -n "s/^$1=//p" "$2" | tail -n 1 | tr -d '\r' || true; }

PROJECT_NAME="$(file_value PROJECT_NAME project.env)"
DEPLOY_HOST="${DEPLOY_HOST:-$(file_value DEPLOY_HOST .env)}"
DEPLOY_USER="${DEPLOY_USER:-$(file_value DEPLOY_USER .env)}"
DEPLOY_USER="${DEPLOY_USER:-deploy}"
REMOTE_DIR="${REMOTE_DIR:-/opt/$PROJECT_NAME}"
IMAGE="$PROJECT_NAME-web"
SSH_BIN="${SSH_BIN:-ssh}"
SSH_OPTS=(-o BatchMode=yes -o StrictHostKeyChecking=accept-new -o ConnectTimeout=15)

log() { printf '\033[1m▶ %s\033[0m\n' "$*"; }
die() { printf '\033[31mGreška: %s\033[0m\n' "$*" >&2; exit 1; }

[ -n "$PROJECT_NAME" ] || die "PROJECT_NAME u project.env je prazan."

require_host() {
  [ -n "$DEPLOY_HOST" ] || die "Nije zadan server. Postavi DEPLOY_HOST u .env ili pokreni s HOST=adresa."
}

remote() { "$SSH_BIN" "${SSH_OPTS[@]}" "$DEPLOY_USER@$DEPLOY_HOST" "$@"; }
rsync_rsh() { printf '%s %s' "$SSH_BIN" "${SSH_OPTS[*]}"; }

# compose naredba produkcijskog stacka, kao tekst za izvršavanje na serveru: compose_cmd <tag>
compose_cmd() {
  printf "cd '%s' && PROJECT_NAME='%s' IMAGE_TAG='%s' docker compose -p '%s' --env-file .env -f infra/docker-compose.yml -f infra/docker-compose.prod.yml" \
    "$REMOTE_DIR" "$PROJECT_NAME" "$1" "$PROJECT_NAME"
}

# remote_compose <tag> <compose argumenti...>
remote_compose() {
  local tag="$1"
  shift
  remote "$(compose_cmd "$tag") $*"
}

current_tag() { remote "cat '$REMOTE_DIR/.current-tag' 2>/dev/null || true"; }

# "healthy" kad je app spreman; prazno ako container ne postoji
app_health() {
  local id
  id="$(remote_compose "$1" ps -q app 2>/dev/null)" || true
  [ -n "$id" ] && remote "docker inspect -f '{{.State.Health.Status}}' $id" 2>/dev/null || true
}
