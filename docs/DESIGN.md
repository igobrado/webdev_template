# Dizajn sustav

> Polazna točka je namjerno neutralna: sistemski font, bijela podloga, jedna plava. Prije izrade stranica
> `ui-ux-designer` je zamjenjuje smjerom za ovaj projekt.

## 1. Smjer
_Nije odabran._ Ovdje dolazi: osjećaj u jednoj rečenici, zašto odgovara publici, poveznica na odabrani prototip u `design/mockups/`.

## 2. Tokeni
Definirani su u `app/src/styles/globals.css` (`@theme`) i dostupni kao Tailwind klase (`bg-paper`, `text-h1`, `py-section`).

| Token | Vrijednost | Namjena |
|---|---|---|
| `--color-page` | `#ffffff` | podloga stranice |
| `--color-paper` | `#f4f4f5` | druga podloga: istaknute sekcije, podnožje |
| `--color-ink` | `#18181b` | tekst |
| `--color-muted` | `#52525b` | sporedni tekst |
| `--color-line` | `#e4e4e7` | linije |
| `--color-field` | `#71717a` | obrub polja (≥ 3:1) |
| `--color-accent` / `--color-on-accent` | `#1d4ed8` / `#ffffff` | poveznice, gumbi, fokus / tekst na njima |
| `--color-error` | `#b91c1c` | greške |

| Tipografija | Vrijednost |
|---|---|
| `text-h1` / `text-h2` / `text-h3` | `clamp(34px, 5vw, 60px)` / `clamp(25px, 3vw, 36px)` / 20 px |
| `text-lead` / `text-body` / `text-small` / `text-note` | 19 / 17 / 15 / 14 px |
| `--font-display`, `--font-body` | `system-ui` |

| Raspored | Vrijednost |
|---|---|
| `gut` (bočni razmak) | `clamp(16px, 4vw, 56px)`, kroz klasu `.wrap` |
| `section` (razmak sekcija) | `clamp(48px, 8vw, 104px)` |
| `--container-content` / `--container-prose` | 1200 px / 680 px |

## 3. Komponente
| Komponenta | Gdje | Napomena |
|---|---|---|
| `SiteShell` | sve stranice | zaglavlje, izbornik (prelama se, bez hamburgera), podnožje |
| `Button`, `ButtonLink` | | jedna varijanta, visina 44 px |
| `Field`, `FieldError` | forme | labela iznad, greška ispod polja |
| `Picture` | slike | srcset, žarišna točka, zamućeni placeholder |
| `Blocks` | početna, stranice | tekst, stavke, poziv na kontakt |

## 4. Pokret
Nema ga. Ako se uvodi: što se pomiče, zašto, trajanje i ponašanje uz `prefers-reduced-motion`.

## 5. Ton
Kako se obraćamo posjetitelju (vi/ti), primjeri dobrih i loših rečenica.
