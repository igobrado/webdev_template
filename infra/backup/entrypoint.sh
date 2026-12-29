#!/bin/sh
# crond ne prosljeđuje okolinu poslovima, pa je spremamo u datoteku koju backup.sh učitava
set -eu
# jednostruki navodnici: lozinke smiju imati $, ` i razmake
# samo ova datoteka je zatvorena; umask ne smije ostati jer backupe čita korisnik deploy
(umask 077 && : > /etc/backup.env)
printenv | grep -E '^(PG|BACKUP_|RESTIC_|AWS_)' | sed "s/'/'\\\\''/g; s/^/export /; s/=/='/; s/\$/'/" > /etc/backup.env
echo "Backup servis pokrenut; raspored: svaki dan u 03:30."
exec crond -f -l 8
