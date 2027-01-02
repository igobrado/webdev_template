# Task 05: Živa skica

**Područje:** dizajn, frontend, backend, baza · **Ovisi o:** 01

## Cilj
Posjetitelj uz svoju rečenicu odmah vidi skicu situacije, a vlasnik u adminu bira skicu za svaku uslugu.

## Opseg
- Početna po prijedlogu C (`design/mockups/prijedlog-c-ziva-skica.html`): skica, pojas odgovora, usluge složene po skupinama
- Jedinstveni radijusi, razmaci i debljine slova na svim stranicama
- Polje „Skica uz rečenicu” i napomena ispod skice u CMS-u, s migracijom postojećih usluga

## Nije u opsegu
- Novi raspored stranica usluga i priča, vlastite skice koje crta vlasnik

## Kriteriji prihvaćanja
- [x] Skica i odabrani gumbi prate rečenicu od prvog prikaza
- [x] Gumbi na računalu ne skaču kad se rečenica promijeni
- [x] Postojeće usluge nakon migracije imaju svoju skicu

## Verifikacija
- `make check`
- `make e2e`
