#!/bin/sh
# Šifrirana kopija izvan servera (restic). Upotreba: offsite.sh push <db.dump> | check | fetch [snimka]
# Slike idu nezapakirane, pa se svaki put šalje samo ono što je novo.
set -eu
# shellcheck disable=SC1091  # datoteku stvara entrypoint.sh pri startu containera
[ -f /etc/backup.env ] && . /etc/backup.env

[ -n "${RESTIC_REPOSITORY:-}" ] || { echo "Kopija izvan servera nije uključena (RESTIC_REPOSITORY je prazan)."; exit 1; }
[ -n "${RESTIC_PASSWORD:-}" ] || { echo "Nedostaje RESTIC_PASSWORD."; exit 1; }
export RESTIC_CACHE_DIR=/tmp/restic-cache

case "${1:-}" in
  push)
    # 10 = repozitorij još ne postoji; svaka druga greška (mreža, lozinka) mora prekinuti posao
    code=0
    restic cat config >/dev/null 2>&1 || code=$?
    if [ "$code" = 10 ]; then
      restic init
    elif [ "$code" != 0 ]; then
      echo "[offsite] GREŠKA: repozitorij nije dostupan ili lozinka nije točna (restic $code)"
      exit 1
    fi
    # stalna putanja, da restic prepozna istu datoteku iz dana u dan
    cp "${2:?Zadaj db.dump}" /data/db.dump
    trap 'rm -f /data/db.dump' EXIT
    restic backup --quiet --host "$BACKUP_NAME" /data/db.dump /data/media
    restic forget --quiet --host "$BACKUP_NAME" --keep-daily 7 --keep-weekly 4 --keep-monthly 6 --prune
    echo "[offsite] gotovo: $(restic snapshots --json --host "$BACKUP_NAME" | grep -o '"short_id"' | wc -l) snimki"
    ;;
  check)
    restic snapshots
    restic check
    ;;
  fetch)
    # snimka → direktorij u obliku koji čita restore.sh
    dir="/backups/offsite_$(date +%Y-%m-%d_%H%M%S)"
    tmp="$dir/tmp"
    mkdir -p "$tmp"
    restic restore "${2:-latest}" --host "$BACKUP_NAME" --target "$tmp"
    mv "$tmp/data/db.dump" "$dir/db.dump"
    tar -czf "$dir/media.tar.gz" -C "$tmp/data/media" .
    rm -rf "$tmp"
    echo "[offsite] preuzeto u $dir; vrati ga s: restore.sh $dir"
    ;;
  *) echo "Upotreba: offsite.sh push <db.dump> | check | fetch [snimka]"; exit 1 ;;
esac
