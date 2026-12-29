---
paths:
  - "design/**"
  - "docs/DESIGN.md"
  - "app/src/styles/**"
---

# Dizajn

- `docs/DESIGN.md` je izvor istine za izgled. Vrijedi ispred svakog skilla; skillovi predlažu, a dokument odlučuje.
- Token se mijenja na dva mjesta zajedno: `app/src/styles/globals.css` i tablica u `docs/DESIGN.md`.
- Nova boja, veličina ili font je novi token s namjenom, ne vrijednost u komponenti.
- Tekst ima kontrast najmanje 4,5:1 (veliki 3:1), obrub polja 3:1. Fokus je uvijek vidljiv.
- Površina za dodir je barem 24 × 24 px, a glavne radnje 44 px.
- Raspored radi od 320 px. Hrvatski tekst je često dulji od engleskog: provjeri oba.
- Prototipi u `design/` su referenca za izgled; njihov kod se ne kopira u aplikaciju.
- Font se poslužuje s vlastite domene (`next/font`) i mora imati hrvatske znakove (`latin-ext`).
