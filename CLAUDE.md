# Upute za rad na projektu

Web stranica s CMS-om: Payload CMS ugrađen u Next.js, PostgreSQL, sve u Dockeru. Što se gradi: `docs/PROJECT.md`.

| Pitanje | Izvor istine |
|---|---|
| Što i za koga | `docs/PROJECT.md` |
| Stack, struktura, podaci, rute | `docs/ARCHITECTURE.md` |
| Izgled i tokeni | `docs/DESIGN.md` |
| Što je sljedeće | `tasks/README.md` |
| Server i objava | `docs/OPERATIONS.md` |
| Agenti, skillovi, nadogradnja | `docs/HARNESS.md` |

Ovaj file, `docs/`, `tasks/` i `.claude/rules/` imaju prednost pred skillovima iz pluginova.

## Naredbe

Node se ne koristi na računalu: sve ide kroz `make` (`make help`) ili `make sh`.

- `make dev` diže stack, `make seed` puni demo sadržaj; adrese ispisuje `make dev` (portovi su u `.env`)
- `make check` prije svakog commita (lint, tipovi, format); `make format` popravlja format
- `make e2e ARGS="-g tekst"` pokreće dio testova, `make e2e` sve
- nakon promjene Payload sheme: `make types` i `make migrate-create name=opis`
- nova ovisnost: dodaj je u `app/package.json`, pa `make install`

## Pravila

- Radi samo opseg taska. Novu ovisnost uvodi s razlogom i zapiši je u `docs/ARCHITECTURE.md`.
- Payload i Next su noviji od većine primjera s interneta. Netrivijalan API provjeri u instaliranoj verziji (`node_modules`), ne iz sjećanja.
- Tajne ne idu u git ni u ispis. `.env*` datoteke ne čitaj; nazivi varijabli su u `.env.example`.
- Objava, rollback, brisanje podataka i sve na serveru traži izričitu potvrdu korisnika.
- Ponašanje dokazuj Playwright testom u `app/e2e`. Drugi test runner ne uvodi bez dogovora.

## Tko radi što

Manji posao radi izravno. Za veći, ako korisnik želi agente: `ui-ux-designer` (izgled), `frontend-dev`, `backend-dev`, `database-engineer`. Pregled rade agenti iz plugina `agent-skills`: `code-reviewer`, `security-auditor`, `accessibility-auditor`, `web-performance-auditor`, `test-engineer`.

## Razlike prema pluginu agent-skills

- Spec su `docs/PROJECT.md` i `docs/ARCHITECTURE.md`, a plan je `tasks/`. Ne stvaraj `SPEC.md`, `tasks/plan.md` ni `tasks/todo.md`.
- Jedan commit po tasku: `Task NN: opis`.
- `npm`/`npx` primjere prevedi u `make` ili `make sh`.
- `CLAUDE.md`, `AGENTS.md` i `.claude/` unutar `tools/agent-harness/*` su upute za autore tih repozitorija i ovdje ne vrijede. Submodule ne uređuj.
