# Task 10: CMS u templateu

**Područje:** frontend, backend · **Ovisi o:** 09

## Cilj
Nova stranica iz `webdev_template` od početka ima uređivanje izravno na stranici, objavu, upite i postavke.

## Opseg
- `app/src/cms` u templateu, spojen na početnu, tekstualne stranice i postavke
- Ogledna kolekcija „Iskustva klijenata”, pravilo `cms.md` i skill `/cms-connect`
- Testovi `cms.spec.ts` koji vrijede za svaku stranicu
- Popravci nađeni pri prijenosu, vraćeni u ovaj projekt: `shapes` ne mora biti stalan objekt, a nazivi polja mogu biti dvojezični

## Nije u opsegu
- Engleski prijevod ekrana CMS-a
- Pregled uživo uz obrasce i posebni obrasci ovog projekta
- Tekstovi iz rječnika templatea (izbornik, obrazac, greške)

## Kriteriji prihvaćanja
- [x] Tekst, slika i popis uređuju se na stranici templatea, a posjetitelj promjenu vidi tek nakon objave
- [x] Migracija čuva postojeći sadržaj objavljenim i može se vratiti
- [x] `app/src/cms` je isti u oba repozitorija

## Verifikacija
- `make check` i `make e2e` u oba repozitorija
- produkcijska slika templatea na praznoj bazi
