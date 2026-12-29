SHELL := /bin/bash
include project.env
export PROJECT_NAME
UID := $(shell id -u)
GID := $(shell id -g)
export UID GID

TAG ?= $(shell git rev-parse --short HEAD 2>/dev/null || echo dev)
# server je amd64; prod-local gradi za arhitekturu ovog računala
PLATFORM ?= linux/amd64
IMAGE = $(PROJECT_NAME)-web

DC = docker compose -p $(PROJECT_NAME) --env-file .env -f infra/docker-compose.yml -f infra/docker-compose.dev.yml
EXEC = $(DC) exec app
PROD_LOCAL = LOG_DIR=$(CURDIR)/logs IMAGE_TAG=$(TAG) docker compose -p $(PROJECT_NAME)-prod --env-file .env.prod-local -f infra/docker-compose.yml -f infra/docker-compose.prod.yml
# server se može zadati i izravno: make deploy HOST=1.2.3.4 (inače DEPLOY_HOST iz .env)
REMOTE_ENV = $(if $(HOST),DEPLOY_HOST=$(HOST) )

.DEFAULT_GOAL := help
.PHONY: help init setup dev down logs ps sh db-shell seed nuke install audit lint typecheck format format-check types importmap check e2e \
	migrate-create migrate-status build prod-local prod-local-down prod-local-restore backup-now harness-status harness-check admin-password \
	vps-bootstrap deploy-env deploy rollback prod-ps prod-logs prod-shell prod-backup backup-pull

help: ## Popis naredbi
	@grep -hE '^[a-zA-Z0-9_-]+:.*## ' $(firstword $(MAKEFILE_LIST)) | sed -E 's/:.*## /\t/' | awk -F'\t' '{printf "  \033[1m%-19s\033[0m %s\n", $$1, $$2}'

## --- početak ---
init: ## Novi projekt iz templatea: NAME=moja-stranica TITLE="Moja stranica" DOMAIN=moja.hr
	@NAME='$(NAME)' TITLE='$(TITLE)' DOMAIN='$(DOMAIN)' ./scripts/init-project.sh

setup: ## Dohvati submodule i stvori .env s tajnama i slobodnim portovima
	@git submodule update --init
	@./scripts/setup.sh

## --- razvoj ---
dev: ## Podigni dev stack (app, baza, Mailpit) i pričekaj da bude spreman
	@test -f .env || { echo "Nema .env. Pokreni: make setup"; exit 1; }
	$(DC) up -d --build --wait --wait-timeout 900
	@set -a; . ./.env; set +a; printf '\n  Stranica: %s\n  Admin:    %s/admin\n  Mailpit:  http://localhost:%s\n' "$$SITE_URL" "$$SITE_URL" "$$MAILPIT_PORT"

down: ## Zaustavi dev stack (podaci ostaju)
	$(DC) down

logs: ## Prati logove aplikacije
	$(DC) logs -f --tail=100 app

ps: ## Status servisa
	$(DC) ps

sh: ## Shell u app containeru
	$(EXEC) sh

db-shell: ## psql u dev bazi
	$(DC) exec db sh -c 'psql -U "$$POSTGRES_USER" -d "$$POSTGRES_DB"'

seed: ## Demo sadržaj i korisnici (postojeće stranice se ne diraju)
	$(EXEC) pnpm payload run src/seed/index.ts

nuke: ## Obriši dev stack, bazu i učitane slike (traži CONFIRM=1)
	@test "$(CONFIRM)" = "1" || { echo "Ovo briše dev bazu, volumene i app/media. Ponovi: make nuke CONFIRM=1"; exit 1; }
	$(DC) down -v
	find app/media -mindepth 1 -delete 2>/dev/null || true

## --- kvaliteta ---
install: ## pnpm install (nakon promjene package.json)
	$(EXEC) pnpm install --no-frozen-lockfile

audit: ## Poznate ranjivosti ovisnosti
	$(EXEC) pnpm audit --prod --audit-level=high

lint: ## ESLint
	$(EXEC) pnpm lint

typecheck: ## TypeScript
	$(EXEC) pnpm typecheck

format: ## Prettier (zapisuje)
	$(EXEC) pnpm format

format-check: ## Prettier (samo provjera)
	$(EXEC) pnpm format:check

check: ## Sve brze provjere usporedno: lint, typecheck, format-check
	@$(MAKE) -j3 lint typecheck format-check

e2e: ## Playwright testovi (dev stack i seed moraju raditi); ARGS="-g tekst"
	./scripts/e2e.sh $(ARGS)

## --- Payload i baza ---
types: ## Generiraj payload-types.ts
	$(EXEC) pnpm generate:types

importmap: ## Generiraj Payload import map
	$(EXEC) pnpm generate:importmap

migrate-create: ## Nova migracija: name=opis
	@test -n "$(name)" || { echo "Zadaj ime: make migrate-create name=opis"; exit 1; }
	$(EXEC) pnpm payload migrate:create $(name)

migrate-status: ## Status migracija
	$(EXEC) pnpm payload migrate:status

## --- agent harness ---
harness-status: ## Verzije submodula sa skillovima
	@git submodule status

harness-check: ## Provjeri da su svi pluginovi, agenti i skillovi iz harnessa na mjestu
	@python3 scripts/harness-check.py

## --- produkcija lokalno ---
build: ## Produkcijski image (PLATFORM=linux/amd64)
	docker buildx build --platform $(PLATFORM) --target runner -t $(IMAGE):$(TAG) -t $(IMAGE):latest --load app

prod-local: ## Produkcijski stack na https://localhost (Caddy, backup, migracije)
	@./scripts/prod-local-env.sh
	@mkdir -p backups logs
	$(MAKE) build PLATFORM=linux/$$(docker version --format '{{.Server.Arch}}')
	$(PROD_LOCAL) up -d --build --wait
	@echo "  https://localhost (self-signed certifikat); gašenje: make prod-local-down"

prod-local-down: ## Zaustavi prod-local (DOWN=-v briše i podatke)
	$(PROD_LOCAL) down $(DOWN)

backup-now: ## Backup u prod-local → backups/
	$(PROD_LOCAL) exec -T backup backup.sh

prod-local-restore: ## Vrati backup u prod-local (DIR=ime iz backups/), briše trenutne podatke
	@test -n "$(DIR)" || { echo "Zadaj DIR=ime-backupa (vidi backups/)"; exit 1; }
	$(PROD_LOCAL) exec -T -e CONFIRM=1 backup restore.sh /backups/$(DIR)
	$(PROD_LOCAL) restart app

## --- server ---
admin-password: ## bcrypt hash za lozinku ispred admina
	@docker run --rm -it caddy:2-alpine caddy hash-password

vps-bootstrap: ## Pripremi novi Ubuntu 24.04 server: HOST=ip
	@test -n "$(HOST)" || { echo "Zadaj server: make vps-bootstrap HOST=ip"; exit 1; }
	./scripts/vps-bootstrap.sh $(HOST)

deploy-env: ## Pošalji .env.production na server
	$(REMOTE_ENV)./scripts/deploy-env.sh

deploy: ## Objavi trenutni commit (uz automatski povratak ako ne uspije)
	$(REMOTE_ENV)./scripts/deploy.sh

rollback: ## Vrati prijašnju verziju: TAG=<tag>
	$(REMOTE_ENV)./scripts/rollback.sh $(TAG)

prod-ps: ## Status servisa na serveru
	$(REMOTE_ENV)./scripts/prod.sh ps

prod-logs: ## Logovi aplikacije na serveru
	$(REMOTE_ENV)./scripts/prod.sh logs -f --tail=200 app

prod-shell: ## Shell u app containeru na serveru
	$(REMOTE_ENV)./scripts/prod.sh exec app sh

prod-backup: ## Ručni backup na serveru
	$(REMOTE_ENV)./scripts/prod.sh exec -T backup backup.sh

backup-pull: ## Preuzmi najnoviji backup u backups/
	$(REMOTE_ENV)./scripts/backup-pull.sh
