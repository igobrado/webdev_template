# Server i objava

Jedan Ubuntu 24.04 server s Dockerom. Projekt živi u `/opt/<PROJECT_NAME>`.

## Prva objava
1. `ssh root@<ip>` mora raditi ključem. Zatim `make vps-bootstrap HOST=<ip>`: korisnik `deploy`, Docker, vatrozid, fail2ban, swap, SSH samo ključem.
2. DNS: A zapisi za domenu i `www` prema serveru.
3. `cp .env.production.example .env.production` i popuni. Hash lozinke ispred admina daje `make admin-password`.
4. U `.env` postavi `DEPLOY_HOST=<ip>`.
5. `make prod-local` i provjeri https://localhost, pa `make prod-local-down DOWN=-v`.
6. `make deploy-env && make deploy`.
7. Na `https://<domena>/admin` odmah napravi prvog korisnika; on postaje vlasnik.

## Redovno
| Radnja | Naredba |
|---|---|
| Nova verzija | `make deploy` (ako ne postane zdrava, sama se vraća prethodna) |
| Povratak na staru | `make rollback TAG=<tag>`; vraća kod, **ne i bazu** |
| Status, logovi | `make prod-ps`, `make prod-logs` |
| Backup sada, preuzimanje | `make prod-backup`, `make backup-pull` |

## Backup
Svaku noć u 03:30 baza i slike idu u `/opt/<ime>/backups`, zadano 14 dana. Uz popunjen `RESTIC_*` šifrirana kopija ide i izvan servera; bez toga kvar servera odnosi i kopije.

Vraćanje isprobaj prije nego što zatreba: `make backup-pull`, `make prod-local`, `make prod-local-restore DIR=<ime>`.

## Više projekata na istom serveru
Nije podržano bez izmjena: svaki projekt diže svoj Caddy na portovima 80 i 443.
