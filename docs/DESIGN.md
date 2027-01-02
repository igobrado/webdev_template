# Dizajn sustav

## 1. Smjer
**Rečenica.** Posjetitelj ne mora znati naziv usluge: složi rečenicu o tome što ima, a stranica mu kaže što treba. Tamnozelena podloga, jedna velika rečenica, skica čestice koja je prati i fluorescentni pojas s odgovorom; bez ukrasnih ikona i stock fotografija. Prototip: `design/mockups/prijedlog-c-ziva-skica.html` (raspored) i `design/mockups/prijedlozi-palete.html` (boje, „Prsluk”).

**Boja.** Zelena sa zemljišta i fluorescentna sa zaštitnog prsluka. Fluorescentna je jedina istaknuta boja: riječ u rečenici, odabrani izbor, međne točke, pojas odgovora i glavni gumb. Na svijetloj podlozi se ne koristi.

**Skica.** Uvijek ista čestica; mijenja se samo ono o čemu rečenica govori, a svjetlija ploha je predmet posla. Na njoj su samo brojevi, bez riječi, pa vrijedi za oba jezika. Međna točka (kružić) je znak stranice: na skici i uz korake odgovora.

## 2. Tokeni
Definirani su u `app/src/styles/globals.css` (`@theme`) i dostupni kao Tailwind klase (`bg-page`, `text-h1`, `py-section`).

| Token | Vrijednost | Namjena |
|---|---|---|
| `--color-page` / `--color-on-page` | `#0f3b2d` / `#f3f8e6` | podloga stranice / tekst i crte na njoj |
| `--color-accent` / `--color-accent-hover` | `#d6ff2e` / `#e6ff80` | istaknuto; tekst na njoj je `ink` |
| `--color-surface` | `#f7faee` | svijetle sekcije i polja; uz `bg-surface` ide `text-ink` |
| `--color-ink` / `--color-ink-hover` | `#10291f` / `#1f5643` | tekst na svijetlom i fluorescentnom, gumb u pojasu odgovora |
| `--color-chip` / `--color-chip-hover` | `#1f5643` / `#2b6b54` | neodabrani izbor |
| `--color-subject` | `#2f7a5f` | predmet posla na skici |
| `--color-muted` | `#4d6358` | sporedni tekst na svijetlom |
| `--color-line` | `#d5dfcd` | linije na svijetlom |
| `--color-field` | `#5d7a6b` | obrub polja |
| `--color-error` / `--color-error-line` | `#ffb4a3` / `#e5484d` | tekst greške na tamnom / obrub neispravnog polja |

Logo: `logo-svijetli.svg` na stranici, `logo.svg` na svijetloj podlozi (admin, podaci za Google).

| Tipografija | Vrijednost |
|---|---|
| `text-display` | `clamp(38px, 5.3vw, 76px)`, samo rečenica na prvom ekranu |
| `text-h1` / `text-h2` / `text-h3` | `clamp(36px, 5vw, 76px)` / `clamp(32px, 3.6vw, 52px)` / 22 px |
| `text-group` | 28 px, početak rečenice u popisu usluga |
| `text-quote` | `clamp(23px, 2.5vw, 34px)`, izjave klijenata |
| `text-lead` / `text-body` / `text-note` | 20 / 18 / 16 px |
| Debljina | naslovi 600, gumbi 600, izbori 500; razmak slova se steže samo na velikim naslovima |
| `--font-body` | Archivo (`next/font`, `src/styles/font.ts`); isti je u adminu |

| Raspored | Vrijednost |
|---|---|
| `gut` (bočni razmak) | `clamp(20px, 3vw, 40px)`, kroz klasu `.wrap` |
| `section` (razmak sekcija) | `clamp(56px, 6.4vw, 96px)` |
| `--container-content` / `--container-prose` | 1280 px / 680 px |
| `rounded-control` / `-photo` / `-word` | 10 px gumbi i polja / 16 px fotografije i poruke / 8 px riječ u rečenici |
| razmaci | koraci od 4 px |

## 3. Komponente
| Komponenta | Gdje | Napomena |
|---|---|---|
| `SiteShell` | sve stranice | zaglavlje, podnožje i traka za kontakt na dnu mobitela |
| `home/SentenceContext` | početna | odabrana rečenica; dijele je sve sekcije |
| `home/SentenceBuilder`, `Answer`, `ServiceList`, `InquiryForm` | početna | rečenica, odgovor, popis složen po onome što posjetitelj ima, upit |
| `home/Drawing` | početna | skica uz rečenicu; popis skica je u `lib/drawings.ts` |
| `home/Person` | početna | predstavljanje; uspravna fotografija 4:5, bez nje naslov lijevo i tekst desno |
| `home/Testimonials` | početna | velike izjave odvojene linijom, bez zvjezdica i kartica; skriveno dok nema objavljenih |
| stranica `stories` | Priče s terena | naslov i fotografija lijevo, problem, posao i završetak desno |
| `Button`, `ButtonLink` | | fluorescentni (`accent`) i tamni u pojasu odgovora (`ink`), visina 56 px |
| `Field` | forma | labela iznad, greška ispod polja |
| `Picture` | slike | srcset, žarišna točka, zamućeni placeholder |
| `Blocks` | ostale stranice | tekst, stavke, poziv na upit |

Gumbi za poziv prikazuju se samo kad je telefon upisan.

**Admin** (boje u `app/(payload)/custom.scss`, izgled u `cms/styles.scss`): iste boje i font, gornja traka s tri kartice umjesto izbornika. Prototip: `design/mockups/prijedlog-laksi-cms.html`. Limeta je samo na glavnoj radnji. Nazivi opisuju mjesto na stranici, ne tehnički pojam. Na stranici koja se uređuje okvir se pojavi tek uz tekst pod pokazivačem; stalno su istaknuta samo prazna mjesta. Na mobitelu su objava i prazna mjesta na dnu.

## 4. Pokret
Novi odgovor i skica pojave se pomakom od 8 px (320 ms), boje gumba prijelazom od 150 ms. Sve ide istom krivuljom, `cubic-bezier(0.22, 1, 0.36, 1)`. Uz `prefers-reduced-motion` nema animacije.

## 5. Ton
Obraćamo se s "vi", običnim riječima i kratkim rečenicama. Naziv elaborata dolazi tek kao odgovor. Ne obećavamo ishod koji ovisi o katastru ili sudu.
- Dobro: "Imam kuću, a nema je u katastru."
- Loše: "Nudimo cjelovita geodetska rješenja."
