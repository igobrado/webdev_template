---
paths:
  - "app/src/collections/**"
  - "app/src/globals/**"
  - "app/src/blocks/**"
  - "app/src/fields/**"
  - "app/src/access/**"
  - "app/src/lib/**"
  - "app/src/payload.config.ts"
  - "app/src/app/**/actions.ts"
---

# Backend

- Svaka kolekcija i global ima izričit `access` za sve operacije. Osobni podaci: `isOwner`. Javni sadržaj sa skicama: `authenticatedOrPublished`.
- **Local API zaobilazi prava pristupa.** Upiti za javne stranice uvijek imaju `overrideAccess: false`. Bez toga skice i skrivena polja izlaze u javnost.
- Unutar hooka proslijedi `req` svakom ugniježđenom pozivu, inače radi izvan transakcije.
- Kolekcija ili global s javnim sadržajem ima `revalidateAfterChange` (i `revalidateAfterDelete`), inače stranica ostaje na starom sadržaju.
- Lokalizirano obavezno polje: `validate: requiredInDefaultLocale`, ne `required: true`, da prijevod može doći kasnije.
- Javna server action: zod provjera, zamka za botove, `rateLimit`, poruke iz rječnika. Uzorak je `contact/actions.ts`.
- Greška e-maila se logira i ne smije srušiti spremanje. Na adresu iz javne forme ne šalji poštu bez ograničenja (zloupotreba).
- U logove ne idu osobni podaci ni tajne.
- Nova env varijabla ide u `.env.example` i `.env.production.example` s komentarom. Čita se pri zahtjevu, ne pri buildu.
- Build ne smije trebati bazu.
- Nakon promjene sheme: `make types`, `make migrate-create name=…`, a uz vlastite admin komponente i `make importmap`.
