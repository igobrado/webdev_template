#!/bin/sh
# Backup baze (pg_dump -Fc) i slika (tar) u /backups/YYYY-MM-DD_HHMM/, uz brisanje starijih od BACKUP_RETENTION_DAYS.
set -eu
# shellcheck disable=SC1091  # datoteku stvara entrypoint.sh pri startu containera
[ -f /etc/backup.env ] && . /etc/backup.env

dir="/backups/$(date +%Y-%m-%d_%H%M)"
mkdir -p "$dir"

echo "[backup] baza → $dir/db.dump"
pg_dump -Fc -f "$dir/db.dump"

echo "[backup] slike → $dir/media.tar.gz"
tar -czf "$dir/media.tar.gz" -C /data/media .

find /backups -mindepth 1 -maxdepth 1 -type d -mtime "+${BACKUP_RETENTION_DAYS:-14}" -exec rm -rf {} +
echo "[backup] gotovo: $(du -sh "$dir" | cut -f1)"

# šifrirana kopija izvan servera
if [ -n "${RESTIC_REPOSITORY:-}" ]; then
  offsite.sh push "$dir/db.dump"
fi
