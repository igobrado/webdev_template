#!/usr/bin/env bash
# Stvara .env iz .env.example s nasumičnim tajnama i slobodnim portovima. Postojeći .env se ne dira.
set -euo pipefail
cd "$(dirname "$0")/.."

if [ -f .env ]; then
  echo ".env već postoji, ništa se ne mijenja."
  exit 0
fi

rand() { openssl rand -hex "${1:-32}"; }

# prvi slobodni port od zadanog nadalje (drugi projekti mogu već raditi na zadanima)
free_port() {
  local port="$1"
  while (exec 3<>"/dev/tcp/127.0.0.1/$port") 2>/dev/null; do port=$((port + 1)); done
  echo "$port"
}

app_port=$(free_port 3000)
db_port=$(free_port 5432)
mailpit_port=$(free_port 8025)

sed \
  -e "s|^APP_PORT=.*|APP_PORT=$app_port|" \
  -e "s|^DB_PORT=.*|DB_PORT=$db_port|" \
  -e "s|^MAILPIT_PORT=.*|MAILPIT_PORT=$mailpit_port|" \
  -e "s|^SITE_URL=.*|SITE_URL=http://localhost:$app_port|" \
  -e "s|^PAYLOAD_SECRET=.*|PAYLOAD_SECRET=$(rand)|" \
  -e "s|^POSTGRES_PASSWORD=.*|POSTGRES_PASSWORD=$(rand)|" \
  -e "s|^SEED_ADMIN_PASSWORD=.*|SEED_ADMIN_PASSWORD=$(rand 10)|" \
  -e "s|^SEED_EDITOR_PASSWORD=.*|SEED_EDITOR_PASSWORD=$(rand 10)|" \
  .env.example > .env
chmod 600 .env

echo "Stvoren .env s nasumičnim tajnama. Portovi: stranica $app_port, baza $db_port, Mailpit $mailpit_port."
echo "Sljedeći korak: make dev"
