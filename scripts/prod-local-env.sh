#!/usr/bin/env bash
# Stvara .env.prod-local za `make prod-local`: localhost domena i nasumične tajne. Postojeća datoteka se ne dira.
set -euo pipefail
cd "$(dirname "$0")/.."

[ -f .env.prod-local ] && { echo ".env.prod-local već postoji."; exit 0; }

rand() { openssl rand -hex "${1:-32}"; }
basic_password="$(rand 10)"
basic_hash="$(docker run --rm caddy:2-alpine caddy hash-password --plaintext "$basic_password")"

{
  sed \
    -e "s|^SITE_DOMAIN=.*|SITE_DOMAIN=localhost|" \
    -e "s|^SITE_URL=.*|SITE_URL=https://localhost|" \
    -e "s|^PAYLOAD_SECRET=.*|PAYLOAD_SECRET=$(rand)|" \
    -e "s|^POSTGRES_PASSWORD=.*|POSTGRES_PASSWORD=$(rand)|" \
    -e "s|^SMTP_HOST=.*|SMTP_HOST=localhost|" \
    -e "/^ADMIN_BASIC_AUTH_/d" \
    .env.production.example
  echo
  echo "# --- samo prod-local ---"
  echo "ADMIN_BASIC_AUTH_USER=vlasnik"
  echo "ADMIN_BASIC_AUTH_HASH='$basic_hash'"
  echo "# lozinka za basic auth: $basic_password"
  echo "BACKUP_DIR=../backups"
  echo "ENV_FILE=../.env.prod-local"
} > .env.prod-local
chmod 600 .env.prod-local
echo "Stvoren .env.prod-local (SMTP nije postavljen: mailovi iz forme se samo logiraju kao greška)."
