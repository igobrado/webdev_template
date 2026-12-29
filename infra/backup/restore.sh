#!/bin/sh
# Vraća bazu i slike iz backup direktorija. DESTRUKTIVNO: briše trenutnu bazu i slike. Traži CONFIRM=1.
# Upotreba: docker compose exec -e CONFIRM=1 backup restore.sh /backups/2026-10-14_0330
set -eu
# shellcheck disable=SC1091  # datoteku stvara entrypoint.sh pri startu containera
[ -f /etc/backup.env ] && . /etc/backup.env

dir="${1:?Zadaj direktorij backupa, npr. /backups/2026-10-14_0330}"
[ "${CONFIRM:-}" = "1" ] || { echo "Ovo briše bazu i slike. Ponovi s CONFIRM=1."; exit 1; }
[ -f "$dir/db.dump" ] && [ -f "$dir/media.tar.gz" ] || { echo "Nema db.dump i media.tar.gz u $dir"; exit 1; }

echo "[restore] baza"
pg_restore --clean --if-exists --no-owner --no-privileges -d "$PGDATABASE" "$dir/db.dump"

echo "[restore] slike"
find /data/media -mindepth 1 -delete
tar -xzf "$dir/media.tar.gz" -C /data/media
# app container radi kao korisnik node (uid 1000)
chown -R 1000:1000 /data/media
echo "[restore] gotovo; restartaj app: docker compose restart app"
