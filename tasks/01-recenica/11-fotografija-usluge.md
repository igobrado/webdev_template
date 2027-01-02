# Task 11: Fotografija usluge

**Područje:** backend, frontend · **Ovisi o:** 09

## Cilj
Svaka usluga može imati jednu fotografiju. Vlasnik je doda, zamijeni ili ukloni na samoj stranici usluge.

## Opseg
- Polje `photo` u kolekciji `services`, s migracijom
- Fotografija ispod naziva na stranici usluge; bez nje posjetitelj ne vidi prazno mjesto
- Ista fotografija pri dijeljenju poveznice i u podacima za tražilice

## Nije u opsegu
- Fotografije u popisu usluga i u odgovoru na početnoj
- Galerija s više fotografija

## Kriteriji prihvaćanja
- [x] Fotografija se dodaje i uklanja na stranici, a posjetitelj promjenu vidi tek nakon objave
- [x] Usluga bez fotografije izgleda kao prije

## Verifikacija
- `make check`
- `make e2e ARGS="-g fotografij"`
