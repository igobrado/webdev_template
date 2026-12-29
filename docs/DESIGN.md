# Dizajn sustav

## 1. Smjer
**Rečenica.** Posjetitelj ne mora znati naziv usluge: složi rečenicu o tome što ima, a stranica mu kaže što treba. Žuta podloga, jedna velika rečenica i crna ploča s odgovorom; bez ukrasnih ikona i stock fotografija. Prototip: `design/za-klijenta/GeoInfinity prijedlog 1 - Recenica.html`.

## 2. Tokeni
Definirani su u `app/src/styles/globals.css` (`@theme`) i dostupni kao Tailwind klase (`bg-page`, `text-h1`, `py-section`).

| Token | Vrijednost | Namjena |
|---|---|---|
| `--color-page` | `#ffc800` | podloga stranice, istaknuto na crnom |
| `--color-surface` | `#ffffff` | bijele sekcije, polja |
| `--color-ink` / `--color-on-ink` | `#141414` / `#ffffff` | tekst, gumbi, ploča odgovora / tekst na njima |
| `--color-chip` / `--color-chip-hover` | `#ffe480` / `#fff1bd` | neodabrani izbor na žutoj |
| `--color-muted` | `#5a5a54` | sporedni tekst na bijeloj |
| `--color-line` | `#dcdcd6` | linije na bijeloj |
| `--color-field` | `#6b5400` | obrub polja (≥ 3:1) |
| `--color-error` | `#8f1010` | greške, čitljive i na žutoj |

| Tipografija | Vrijednost |
|---|---|
| `text-display` | `clamp(38px, 7.6vw, 112px)`, samo rečenica na prvom ekranu |
| `text-h1` / `text-h2` / `text-h3` | `clamp(36px, 5vw, 76px)` / `clamp(32px, 4vw, 58px)` / 22 px |
| `text-quote` | `clamp(23px, 2.5vw, 34px)`, izjave klijenata |
| `text-lead` / `text-body` / `text-note` | 20 / 18 / 16 px |
| `--font-body` | Archivo (`next/font`, `src/styles/font.ts`); isti je u adminu |

| Raspored | Vrijednost |
|---|---|
| `gut` (bočni razmak) | `clamp(20px, 3vw, 40px)`, kroz klasu `.wrap` |
| `section` (razmak sekcija) | `clamp(52px, 6.4vw, 96px)` |
| `--container-content` / `--container-prose` | 1280 px / 680 px |
| `rounded-pill` / `-chip` / `-panel` / `-field` | 999 / 24 / 28 / 14 px |

## 3. Komponente
| Komponenta | Gdje | Napomena |
|---|---|---|
| `SiteShell` | sve stranice | zaglavlje, podnožje i traka za kontakt na dnu mobitela |
| `home/SentenceContext` | početna | odabrana rečenica; dijele je sve sekcije |
| `home/SentenceBuilder`, `Answer`, `ServiceList`, `InquiryForm` | početna | rečenica, odgovor, popis, upit |
| `home/Person` | početna | predstavljanje; uspravna fotografija 4:5, bez nje naslov lijevo i tekst desno |
| `home/Testimonials` | početna | velike izjave odvojene linijom, bez zvjezdica i kartica; skriveno dok nema objavljenih |
| stranica `stories` | Priče s terena | naslov i fotografija lijevo, problem, posao i završetak desno |
| `Button`, `ButtonLink` | | tamni (`ink`) i žuti na crnoj podlozi (`page`), visina 56 px |
| `Field` | forma | labela iznad, greška ispod polja |
| `Picture` | slike | srcset, žarišna točka, zamućeni placeholder |
| `Blocks` | ostale stranice | tekst, stavke, poziv na upit |

Gumbi za poziv prikazuju se samo kad je telefon upisan.

**Admin** (`app/(payload)/custom.scss`, `components/admin/`): iste boje i font, vlastiti izbornik i početna ploča. Nazivi opisuju mjesto na stranici, ne tehnički pojam.

## 4. Pokret
Novi odgovor se pojavi pomakom od 8 px (240 ms), boje gumba prijelazom od 150 ms. Uz `prefers-reduced-motion` nema animacije.

## 5. Ton
Obraćamo se s "vi", običnim riječima i kratkim rečenicama. Naziv elaborata dolazi tek kao odgovor. Ne obećavamo ishod koji ovisi o katastru ili sudu.
- Dobro: "Imam kuću, a nema je u katastru."
- Loše: "Nudimo cjelovita geodetska rješenja."
