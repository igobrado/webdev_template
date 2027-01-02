# Task 09: CMS odvojen od projekta

**Područje:** frontend, backend · **Ovisi o:** 08

## Cilj
CMS se može prenijeti u predložak i spojiti na drugu stranicu popunjavanjem jedne datoteke.

## Opseg
- Opći dio u `src/cms/`, sve o ovoj stranici u `src/cms.config.ts`
- Prijevodi, slike, veze i izbori čitaju se iz Payload sheme
- Boje admina su varijable koje zadaje projekt
- ESLint čuva granicu

## Nije u opsegu
- Prijenos u `webdev_template`, pravilo i skill za spajanje, opći testovi koji čitaju config
- Pregled uživo uz obrasce (`PreviewTarget`, `PreviewFollow`) ostaje u projektu

## Kriteriji prihvaćanja
- [x] `src/cms/` ne uvozi ništa o uslugama, pričama ni skicama
- [x] Ponašanje i izgled su isti; postojeći testovi prolaze

## Verifikacija
- `make check`
- `make e2e`
