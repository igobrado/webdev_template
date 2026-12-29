#!/usr/bin/env bash
# Pretvara kopiju templatea u novi projekt: ime, naslov i domena na svim mjestima gdje se pojavljuju.
# Upotreba: make init NAME=moja-stranica TITLE="Moja stranica" DOMAIN=mojastranica.hr
# Može se ponoviti (mijenja trenutne vrijednosti). Pokreni prije `make setup`.
set -euo pipefail
cd "$(dirname "$0")/.."

die() { echo "Greška: $*" >&2; exit 1; }

NAME="${NAME:-}"; TITLE="${TITLE:-}"; DOMAIN="${DOMAIN:-}"
[[ "$NAME" =~ ^[a-z][a-z0-9-]{1,40}$ ]] || die "NAME: mala slova, brojke i crtice, npr. NAME=moja-stranica"
[ -n "$TITLE" ] || die 'Nedostaje TITLE, npr. TITLE="Moja stranica"'
[[ "$DOMAIN" =~ ^[a-z0-9.-]+\.[a-z]{2,}$ ]] || die "DOMAIN: samo domena, npr. DOMAIN=mojastranica.hr"
case "$TITLE" in *[\'\\\|\&]*) die "TITLE ne smije sadržavati znakove ' \\ | &" ;; esac

# sed -i nije isti na macOS-u i Linuxu, pa ide preko privremene datoteke (cat čuva prava izvorne)
edit() {
  local file="$1" tmp
  shift
  tmp="$(mktemp)"
  sed "$@" "$file" > "$tmp"
  cat "$tmp" > "$file"
}

old_domain="$(sed -n 's/^SITE_DOMAIN=//p' .env.production.example)"
old_domain_re="${old_domain//./\\.}"

edit project.env -e "s|^PROJECT_NAME=.*|PROJECT_NAME=$NAME|"
edit app/package.json -e "s|^  \"name\": .*|  \"name\": \"$NAME\",|"
edit app/src/lib/site.ts -e "s|^export const SITE_NAME = .*|export const SITE_NAME = '$TITLE'|"
edit .env.example -e "s|$old_domain_re|$DOMAIN|g"
edit .env.production.example -e "s|$old_domain_re|$DOMAIN|g"

echo "Projekt: $NAME · $TITLE · $DOMAIN"
if [ -f .env ]; then
  echo "Napomena: .env već postoji i nije promijenjen (e-mail adrese u njemu su stare)."
fi
echo "Dalje: make setup && make dev && make seed, pa u Claude Codeu /new-site"
