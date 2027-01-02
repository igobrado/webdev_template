# Arhitektura

## 1. Stack
| Sloj | Odabir |
|---|---|
| Frontend | Next.js 16 (App Router), React 19, Tailwind CSS 4 |
| CMS i backend | Payload CMS 3.92, ugrađen u istu Next aplikaciju |
| Baza | PostgreSQL 17 |
| Pregled uživo | `@payloadcms/live-preview-react` (osvježava stranicu kad admin spremi skicu) |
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
  src/collections/       services, subjects, testimonials, stories, pages, media, inquiries, users
  src/globals/           home, stories-page, site-settings, interface
  src/blocks/            blokovi sadržaja; prikaz je u components/Blocks.tsx
  src/access/            pravila pristupa
  src/components/        React komponente; home/ je početna, admin/ sučelje CMS-a
  src/i18n/              jezici, tablica ruta, nazivi za čitače ekrana
  src/lib/               upiti, SEO, e-mail, rate limit, revalidacija
  src/migrations/        migracije baze (generirane, commitane)
  src/seed/              početni tekstovi i razvojni korisnici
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
| `stories` | `/price-s-terena` | `/en/stories` |
| `service` | `/usluge/[slug]` | `/en/services/[slug]` |
| `page` | `/[slug]` | `/en/[slug]` |

`proxy.ts` prepisuje javni URL na `/[locale]/…`. Slug stranice je lokaliziran; prazan prijevod pada na hrvatski.
CMS odbija slug koji je već ruta aplikacije.

**Uklanjanje engleskog ili dodavanje jezika:** `i18n/config.ts`, `i18n/routes.ts`, `i18n/dictionaries/`, `localization` u `payload.config.ts`, objekti `{ hr, en }` u `lib/queries.ts`, `lib/seo.ts`, `app/sitemap.ts` i `LanguageSwitch`. TypeScript javlja što je ostalo.

## 4. Podaci i cache
- Stranice čitaju Payload kroz Local API u `lib/queries.ts`, uz `overrideAccess: false`.
- Rezultati su u Next cacheu pod jednim tagom. Svaka izmjena sadržaja u adminu poništava cijeli tag, što je za malu stranicu dovoljno.
- Stranice se renderiraju na zahtjev, pa build ne treba bazu.

- **Tekstovi:** svaki vidljivi tekst je u CMS-u. U `i18n/dictionaries` su samo nazivi za čitače ekrana i jezike.
- **Rečenice:** `lib/sentences.ts` spaja početak (`subjects`), nastavak (`services`) i zajedničko "Nešto drugo" (`home.other`). Koriste ga stranica i obrada upita, pa iz forme dolazi samo ključ rečenice.
- **Skica uz rečenicu:** usluga u polju `drawing` bira jednu od skica iz `lib/drawings.ts`; crta ih `components/home/Drawing`. Nova skica traži oboje i migraciju (enum). "Nešto drugo" uvijek ima samu česticu.
- **Pitanja i odgovori:** ekran `components/admin/Questions` zamjenjuje popis kolekcije `services`; rečenica se popunjava u `SentenceField`, a tekst gumba nastaje iz nje (`lib/ending.ts`).
- **Iskustva i priče:** dok ništa nije objavljeno, na početnoj nema dijela s iskustvima, a stranica priča vraća 404 i nema je u izborniku. Seed ih upisuje samo kao skice. Popis u adminu je `components/admin/EntryList`.
- **Tražilice:** svaka objavljena usluga ima stranicu s istim odgovorom; adresa nastaje iz naslova pri prvoj objavi. `lib/business.ts` ispisuje podatke o firmi (schema.org) iz Podataka o firmi, a prvi grad iz polja „Gdje radite” dodaje se u naslove usluga. `robots.txt` dopušta slike pod `/api/media/file/`.
- **Skice:** usluge, stranice i globali spremaju se sami kao skica; javnost vidi zadnju objavu.
- **Pregled uživo:** admin otvara stranicu s `?preview=1`, `proxy.ts` to prenosi u header, a `lib/queries.ts` vraća skicu samo prijavljenom korisniku i bez cachea. `admin/PreviewFollow` javlja koje se polje uređuje, a `PreviewTarget` pregled pomakne do tog teksta. Klik na tekst odgovora u pregledu otvara ga u ladici (`admin/AnswerEditor`).
- **Piši po stranici:** ekran `/admin/uredi` (`admin/PageEditView`, `PageEditor`) u okviru otvara pregled s `&uredi=1`, a `PageEditing` u njemu pretvara svaki element s `data-edit` u polje. Oznaku daje `editable()` iz `lib/edit.ts` (dokument i put polja); element smije imati samo taj tekst. Upisano sprema admin kroz REST kao skicu, polje po polje. Nova vidljiva riječ iz CMS-a treba tu oznaku. `subjects` nema skicu, pa njegove izmjene čekaju gumb Objavi. Popis za objavu unaprijed označuje samo ono što je mijenjano na tom ekranu. Obrasci ostaju za slike, tekstualne stranice i tekstove koji se na stranici ne vide.
- **Prazna baza:** u produkciji početne tekstove upisuje `onInit` (`seed/content.ts`), u devu `make seed`. Čim početna postoji, ne diraju se.

## 5. Prava pristupa
| Kolekcija | Javnost | Urednik | Vlasnik |
|---|---|---|---|
| `pages`, `services`, `testimonials`, `stories`, `stories-page`, `home`, `interface`, `site-settings` | objavljeno (bez `inquiryNotifyTo`) | sve | sve |
| `media`, `subjects` | čitanje | sve | sve |
| `inquiries` | samo slanje kroz formu | ništa | sve |
| `users` | ništa | samo sebe | sve |

Prvi korisnik na praznoj bazi postaje vlasnik. U produkciji su `/admin` i `/api` dodatno iza lozinke u Caddyju.

## 6. Upit
Obrazac je na dnu početne (`#upit`). Dovoljan je telefon ili e-mail; uz odabranu rečenicu poruka nije obavezna.
Provjera na serveru, skriveno polje i najmanje vrijeme ispunjavanja protiv botova, najviše 5 upita na sat po IP adresi (u memoriji, za jedan container). Upit se sprema, pa vlasnik dobije e-mail; ako slanje ne uspije, upit ostaje spremljen.

## 7. Odstupanja i odluke
| Datum | Odluka | Razlog |
|---|---|---|
| 2026-12-29 | Nema zasebne stranice Kontakt | odabrana rečenica se prenosi u obrazac na istoj stranici |
| 2026-12-29 | Sučelje admina samo na hrvatskom | vlasnik je iz Hrvatske; sadržaj ostaje dvojezičan |
| 2026-12-29 | Početna migracija ponovno generirana | produkcija još nije postojala |
