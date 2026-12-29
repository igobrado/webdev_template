---
paths:
  - "app/src/migrations/**"
  - "app/src/collections/**"
  - "app/src/globals/**"
  - "infra/backup/**"
---

# Baza

- U devu Payload sam sinkronizira shemu (push). U produkciji rade samo migracije, pri startu aplikacije. Promjena sheme bez migracije ruši produkciju, a u devu se ne vidi.
- Migracija se generira (`make migrate-create name=kratak-opis`), pročita i commita zajedno s promjenom sheme i `payload-types.ts`.
- Objavljena migracija se ne mijenja; ispravak je nova migracija.
- Preimenovanje polja je za generator brisanje i dodavanje, pa bi podaci nestali. U migraciji ga ručno pretvori u `RENAME COLUMN` ili prenesi podatke.
- Brisanje polja s podacima ide u dva deploya: prvo kod prestane koristiti polje, zatim se briše. Tako radi i `make rollback`, koji vraća kod, ali ne i bazu.
- Polja po kojima se filtrira ili sortira imaju `index: true`.
- Migraciju isprobaj u `make prod-local` prije objave.
- Prije rizične migracije na serveru: `make prod-backup`.
