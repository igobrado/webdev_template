# Task 08: Stranica je CMS

**Područje:** backend, frontend · **Ovisi o:** 07

## Cilj
Vlasnik sve svakodnevno radi na samoj stranici; obrasci i popisi mu više ne trebaju.

## Opseg
- Tri kartice (Stranica, Upiti, Postavke) umjesto početne ploče i izbornika, i na mobitelu
- Na stranici: tekstovi svih stranica, fotografije, skice, dodavanje, premještanje i brisanje stavki
- Vodič kroz prazna mjesta, popis promjena s Poništi, povijest objava
- Brisanje i izmjene izbora „Što imate?” čekaju objavu (migracija)
- Neprevedena tekstualna stranica radi i na engleskoj adresi

## Nije u opsegu
- Novi izbor uz „Što imate?”, nova tekstualna stranica i novi odlomci: ostaju u obrascima

## Kriteriji prihvaćanja
- [x] Dodano, premješteno i obrisano javno je tek nakon objave i može se vratiti
- [x] Ranije skice se ne objavljuju bez izričitog odabira
- [x] Engleski tekst ne mijenja hrvatski, ni u odlomcima
- [x] Urednik ne vidi upite
- [x] Postojeći izbori nakon migracije ostaju objavljeni

## Verifikacija
- `make check`
- `make e2e`
