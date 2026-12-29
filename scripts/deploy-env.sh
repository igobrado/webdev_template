#!/usr/bin/env bash
# Šalje lokalni .env.production na server kao <mapa projekta>/.env (chmod 600).
# Ako na serveru već postoji drukčija datoteka, prikaže razliku u NAZIVIMA varijabli (ne vrijednostima) i pita.
set -euo pipefail
# shellcheck source=lib.sh
source "$(dirname "$0")/lib.sh"
require_host
[ -f .env.production ] || die "Nema .env.production. Kopiraj .env.production.example i popuni ga."
for key in PAYLOAD_SECRET POSTGRES_PASSWORD ADMIN_BASIC_AUTH_USER ADMIN_BASIC_AUTH_HASH; do
  [ -n "$(file_value "$key" .env.production)" ] || die "$key u .env.production je prazan."
done

keys() { grep -E '^[A-Z_]+=' | cut -d= -f1 | sort; }

current="$(remote "cat '$REMOTE_DIR/.env' 2>/dev/null || true")"
if [ -n "$current" ]; then
  if [ "$current" = "$(cat .env.production)" ]; then
    log ".env na serveru je već isti."
    exit 0
  fi
  log "Na serveru već postoji drukčiji .env. Razlika u nazivima varijabli (< server, > lokalno):"
  diff <(keys <<<"$current") <(keys < .env.production) || true
  if [ "${FORCE:-}" != "1" ]; then
    read -r -p "Prepisati .env na serveru? [y/N] " answer
    [ "$answer" = "y" ] || die "Prekinuto."
  fi
fi

remote "umask 077 && mkdir -p '$REMOTE_DIR' && cat > '$REMOTE_DIR/.env' && chmod 600 '$REMOTE_DIR/.env'" < .env.production
log "Poslan .env.production → $DEPLOY_HOST:$REMOTE_DIR/.env"
