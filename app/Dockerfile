# syntax=docker/dockerfile:1

# ---- dev: izvorni kod dolazi kroz bind mount, ovisnosti se instaliraju pri startu containera ----
FROM node:24.23-alpine AS dev
RUN apk add --no-cache libc6-compat
ENV NEXT_TELEMETRY_DISABLED=1
# pnpm je instaliran globalno (ne preko corepacka) da ga može koristiti i ne-root korisnik (uid hosta)
RUN npm install -g pnpm@12.11.2
WORKDIR /app
# mount točke za volumene moraju biti zapisive za bilo kojeg korisnika
RUN mkdir -p node_modules .next && chmod 777 node_modules .next
EXPOSE 3000
CMD ["pnpm", "dev"]

# ---- deps: ovisnosti za build ----
FROM node:24.23-alpine AS deps
RUN apk add --no-cache libc6-compat
RUN npm install -g pnpm@12.11.2
WORKDIR /app
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc ./
# zakrpe ovisnosti (pnpm-workspace.yaml → patchedDependencies)
COPY patches ./patches
RUN pnpm install --frozen-lockfile

# ---- build: Next standalone; build NE smije trebati bazu (stranice su dinamičke) ----
FROM deps AS build
ENV NEXT_TELEMETRY_DISABLED=1
COPY . .
# lažne vrijednosti samo da se config može učitati; nijedan upit se ne izvršava tijekom builda
RUN PAYLOAD_SECRET=build-only DATABASE_URL=postgres://build:build@localhost:5432/build SITE_URL=http://localhost:3000 \
    pnpm build

# ---- runner: minimalan image, ne-root korisnik ----
FROM node:24.23-alpine AS runner
RUN apk add --no-cache libc6-compat
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/public ./public
# volumen za učitane slike mora biti zapisiv za korisnika node
RUN mkdir -p /app/media && chown node:node /app/media
USER node
EXPOSE 3000
# robots.txt ne dira bazu pa je dobra lagana provjera; stvarno zdravlje baze osigurava depends_on u composeu
HEALTHCHECK --interval=15s --timeout=5s --start-period=40s --retries=5 \
  CMD wget -qO- http://127.0.0.1:3000/robots.txt >/dev/null || exit 1
CMD ["node", "server.js"]
