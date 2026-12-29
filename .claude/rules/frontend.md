---
paths:
  - "app/src/app/(frontend)/**"
  - "app/src/components/**"
  - "app/src/i18n/**"
  - "app/src/styles/**"
---

# Frontend

- Server komponente su zadane. `'use client'` samo za stanje, efekte ili API preglednika, i to na najmanjem dijelu stabla.
- Podaci dolaze iz `src/lib/queries.ts`; komponente ne zovu Payload izravno.
- URL-ovi samo kroz `href()` iz `src/i18n/routes.ts`. Nova ruta = redak u toj tablici i mapa u `app/(frontend)/[locale]/`; `page` ostaje zadnji.
- Vidljivi tekst je iz CMS-a, na svim jezicima; u `src/i18n/dictionaries` su samo nazivi za čitače ekrana. Nikad izravno u komponenti.
- Boje, veličine fonta i razmaci sekcija samo iz tokena (`src/styles/globals.css`, opis u `docs/DESIGN.md`).
- Slike kroz `Picture`: `sizes` odgovara stvarnoj širini, `priority` samo za najveću sliku pri vrhu.
- Promjena jezika ide običnim `<a>`, jer root layout mora ponovno renderirati `<html lang>`.
- Forme: server action i `useActionState`, provjera na serveru, greška uz polje, fokus na prvo neispravno. Uzorak je `home/InquiryForm`.
- Animacije poštuju `prefers-reduced-motion`.
- Vanjski servis (video, karta, analitika, font) traži iznimku u CSP-u (`infra/Caddyfile`). U devu CSP-a nema, pa provjeri u `make prod-local`.
