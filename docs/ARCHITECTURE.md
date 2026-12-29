# Arhitektura

## 1. Stack
| Sloj | Odabir |
|---|---|
| Frontend | Next.js 16 (App Router), React 19, Tailwind CSS 4 |
| CMS i backend | Payload CMS 3.92, ugrađen u istu Next aplikaciju |
| Baza | PostgreSQL 17 |
| E-mail | SMTP (nodemailer); u devu Mailpit |
| Proxy i HTTPS | Caddy 2 |
| Testovi | Playwright i axe, u Dockeru |
| Runtime | Node 24, pnpm 12, sve u Dockeru |

Točne verzije su u `app/package.json`. Svi `@payloadcms/*` paketi i `payload` moraju biti na istoj verziji.

## 2. Struktura
```
app/                     Next.js + Payload (jedan paket)
  src/app/(frontend)/    javne stranice ([locale] = hr | en)
  src/app/(payload)/     admin i REST API (generira Payload, ne uređuje se)
  src/collections/       pages, inquiries, media, users
  src/globals/           home, site-settings
  src/blocks/            blokovi sadržaja; prikaz je u components/Blocks.tsx
  src/access/            pravila pristupa
  src/components/        React komponente
  src/i18n/              jezici, tablica ruta, rječnici
  src/lib/               upiti, SEO, e-mail, rate limit, revalidacija
  src/migrations/        migracije baze (generirane, commitane)
  src/seed/              demo sadržaj
  src/proxy.ts           javni URL → interna ruta
  e2e/                   Playwright testovi
infra/                   docker-compose (dev, prod), Caddyfile, backup
scripts/                 skripte iza make naredbi
docs/  tasks/  design/   dokumentacija, plan, prototipi
.claude/                 agenti, pravila i skillovi projekta
tools/agent-harness/     marketplace i submoduli sa skillovima
```

## 3. Rute i jezici
Hrvatski je zadani i nema prefiks; engleski je pod `/en`. Tablica je u `src/i18n/routes.ts`:

| Ključ | HR | EN |
|---|---|---|
| `home` | `/` | `/en` |
| `contact` | `/kontakt` | `/en/contact` |
| `page` | `/[slug]` | `/en/[slug]` |

`proxy.ts` prepisuje javni URL na `/[locale]/…`. Slug stranice je lokaliziran; prazan prijevod pada na hrvatski.
CMS odbija slug koji je već ruta aplikacije.

**Uklanjanje engleskog ili dodavanje jezika:** `i18n/config.ts`, `i18n/routes.ts`, `i18n/dictionaries/`, `localization` u `payload.config.ts`, objekti `{ hr, en }` u `lib/queries.ts`, `lib/seo.ts`, `app/sitemap.ts` i `LanguageSwitch`. TypeScript javlja što je ostalo.

## 4. Podaci i cache
- Stranice čitaju Payload kroz Local API u `lib/queries.ts`, uz `overrideAccess: false`.
- Rezultati su u Next cacheu pod jednim tagom. Svaka izmjena sadržaja u adminu poništava cijeli tag, što je za malu stranicu dovoljno.
- Stranice se renderiraju na zahtjev, pa build ne treba bazu.

## 5. Prava pristupa
| Kolekcija | Javnost | Urednik | Vlasnik |
|---|---|---|---|
| `pages` | objavljene | sve | sve |
| `media`, `home`, `site-settings` | čitanje (bez `inquiryNotifyTo`) | sve | sve |
| `inquiries` | samo slanje kroz formu | ništa | sve |
| `users` | ništa | samo sebe | sve |

Prvi korisnik na praznoj bazi postaje vlasnik. U produkciji su `/admin` i `/api` dodatno iza lozinke u Caddyju.

## 6. Kontakt forma
Provjera na serveru, skriveno polje i najmanje vrijeme ispunjavanja protiv botova, najviše 5 upita na sat po IP adresi (u memoriji, za jedan container). Upit se sprema, pa vlasnik dobije e-mail; ako slanje ne uspije, upit ostaje spremljen.

## 7. Odstupanja i odluke
| Datum | Odluka | Razlog |
|---|---|---|
| | | |
