#!/usr/bin/env bash
# Kopira najnoviji backup s servera u lokalni backups/ (baza i slike).
set -euo pipefail
# shellcheck source=lib.sh
source "$(dirname "$0")/lib.sh"
require_host
latest="$(remote "ls -1 '$REMOTE_DIR/backups' | sort | tail -1")"
[ -n "$latest" ] || die "Na serveru nema backupa. Pokreni: make prod-backup"
mkdir -p backups
log "Preuzimam $latest"
rsync -az -e "$(rsync_rsh)" "$DEPLOY_USER@$DEPLOY_HOST:$REMOTE_DIR/backups/$latest" backups/
log "Spremljeno u backups/$latest"
