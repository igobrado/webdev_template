# CMS

Uređivanje izravno na stranici, objava, upiti i postavke. Mapa ne zna ništa o pojedinoj stranici: **za novu stranicu mijenja se `src/cms.config.ts`, a ne ovo.** ESLint ne dopušta uvoz iz ostatka projekta osim onoga navedenog niže.

| Dio                     | Uloga                                                     |
| ----------------------- | --------------------------------------------------------- |
| `config.ts`             | oblik datoteke `cms.config.ts`, s opisom svake mogućnosti |
| `plugin.ts`             | Payload plugin: gornja traka i ekran `/admin/uredi`       |
| `schema.ts`             | čita prijevode, slike, veze i izbore iz Payload sheme     |
| `protocol.ts`           | `editable()` i poruke između stranice i admina            |
| `fields.ts`             | `removedField`, `isKept`, `autosavedDrafts`               |
| `page/`                 | alati koji se crtaju na stranici (Tailwind)               |
| `admin/`, `styles.scss` | ekrani admina (bez Tailwinda)                             |

## Spajanje na projekt

1. `payload.config.ts`: `plugins: [cmsPlugin]`. `next.config.ts`: preusmjeri `/admin` na `/admin/uredi`.
2. `custom.scss`: `@use '../../cms/styles'` i vrijednosti za `--cms-*`.
3. `proxy.ts` prenosi `PREVIEW_PARAM` i `EDIT_PARAM` u headere, a `lib/queries.ts` uz njih prijavljenom vraća skicu.
4. Stranica u uređivanju crta `PageEditing`; `shapes` su tekstovi koji se prikazuju drukčije nego što se spremaju.
5. Svaki vidljivi tekst dobiva `editable(dokument, polje)`.
6. Kolekcija koja se uređuje na stranici ima `versions: autosavedDrafts`, `orderable` i `removedField`, a upiti je filtriraju s `isKept`.
7. Upiti: kolekcija `inquiries` s poljem `status` (`new`, `answered`), popis `@/cms/admin/Inbox#Inbox` i `inbox` u configu. Bez `inbox` nema kartice Upiti.
8. `make importmap`.

## Što očekuje od projekta

`@/cms.config`, `@/access` (`isOwnerUser`), `@/i18n/*`, `@/components/Picture` (`relativeUrl`), `@/lib/phone`, kolekcije `users` (s `role`) i `media`, `/znak.svg`, te Tailwind tokene koje koristi `page/`: `surface`, `ink`, `muted`, `line`, `field`, `chip`, `accent`, `text-note`, `rounded-word`, `-control` i `-photo`.
