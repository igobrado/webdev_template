# Task 04: Pronalaženje na Googleu

**Područje:** frontend, backend · **Ovisi o:** 03

## Cilj
Tko traži uslugu poput „upis kuće u katastar Sisak” može doći izravno na stranicu te usluge.

## Opseg
- Stranica za svaku uslugu (HR i EN), uređuje se u Pitanjima i odgovorima
- Podaci o firmi za tražilice, mjesto rada u naslovima, sitemap, pristup slikama

## Nije u opsegu
- Google Business Profile i recenzije (vodi ih vlasnik), oglasi, stranice po gradovima

## Kriteriji prihvaćanja
- [x] Svaka objavljena usluga ima svoju adresu, naslov i opis te je u sitemapu
- [x] Podaci koji nisu upisani ne ispisuju se tražilicama

## Verifikacija
- `make check`
- `make e2e`
- nakon objave: Google Search Console i Rich Results Test
