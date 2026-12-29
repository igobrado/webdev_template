# Web template

Polazna točka za nove web stranice: gotov kostur (Next.js, Payload CMS, PostgreSQL, Docker, objava na server) i agent harness za Claude Code koji pokriva UI/UX dizajn, frontend, backend i bazu.

## Nova stranica

Potrebni su Docker (s Composeom i Buildxom), `git`, `make`, `openssl` i `python3`. Node nije potreban.

1. Napravi prazan repozitorij za novu stranicu, pa:

   ```bash
   git clone --recurse-submodules git@github.com:igobrado/webdev_template.git moja-stranica
   cd moja-stranica
   git remote rename origin template
   git remote add origin git@github.com:<korisnik>/moja-stranica.git
   ```

2. Postavi ime i pokreni:

   ```bash
   make init NAME=moja-stranica TITLE="Moja stranica" DOMAIN=mojastranica.hr
   make setup     # submoduli, .env s tajnama i slobodnim portovima
   make dev       # prvi put traje nekoliko minuta
   make seed      # demo sadržaj i korisnici
   ```

3. Otvori mapu u Claude Codeu, potvrdi da joj vjeruješ i pokreni `/new-site`. Razgovor završava popunjenim `docs/PROJECT.md` i popisom taskova; dalje ide `/next-task`.

GitHub ne dopušta fork vlastitog repozitorija na isti račun, zato ide kloniranje. Poboljšanja templatea kasnije stižu s `git fetch template && git merge template/main`.

Adrese ispisuje `make dev`. Prijava u admin: `SEED_ADMIN_EMAIL` i `SEED_ADMIN_PASSWORD` iz `.env`. Više projekata može raditi istovremeno jer svaki dobije svoje portove.

## Što je unutra

| Mapa | Sadržaj |
|---|---|
| `app/` | aplikacija: početna, stranice iz blokova, kontakt forma, HR/EN, SEO, uloge vlasnik i urednik |
| `infra/`, `scripts/` | Docker za dev i produkciju, Caddy, backup, objava s automatskim povratkom |
| `.claude/` | agenti, pravila po dijelovima koda, skillovi `/new-site` i `/next-task` |
| `tools/agent-harness/` | šest javnih repozitorija sa skillovima, kao submoduli na zaključanim verzijama |
| `docs/` | [projekt](docs/PROJECT.md), [arhitektura](docs/ARCHITECTURE.md), [dizajn](docs/DESIGN.md), [server](docs/OPERATIONS.md), [harness](docs/HARNESS.md) |
| `tasks/` | plan po fazama i predlošci taskova |

## Naredbe

`make help` ispisuje sve. Najčešće: `make dev`, `make down`, `make logs`, `make check`, `make e2e`, `make types`, `make migrate-create name=opis`, `make prod-local`, `make deploy`.
