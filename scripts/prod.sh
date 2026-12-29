#!/usr/bin/env bash
# docker compose produkcijskog stacka na serveru: ./scripts/prod.sh logs -f --tail=200 app
set -euo pipefail
# shellcheck source=lib.sh
source "$(dirname "$0")/lib.sh"
require_host
[ "$#" -gt 0 ] || die "Zadaj compose naredbu, npr.: ps | logs -f app | exec app sh"
tag="$(current_tag)"
# -t samo kad je terminal, inače ssh ne šalje stdin ispravno
if [ -t 0 ]; then
  "$SSH_BIN" "${SSH_OPTS[@]}" -t "$DEPLOY_USER@$DEPLOY_HOST" "$(compose_cmd "${tag:-latest}") $*"
else
  remote_compose "${tag:-latest}" "$*"
fi
