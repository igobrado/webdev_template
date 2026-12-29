#!/usr/bin/env bash
# Priprema novi Ubuntu 24.04 VPS: deploy korisnik, Docker, vatrozid, fail2ban, swap, zaključan SSH.
# Upotreba (s lokalnog računala):  ./scripts/vps-bootstrap.sh <ip-ili-host>   (make vps-bootstrap HOST=<ip>)
# Preduvjet: `ssh root@<host>` radi ključem. Skripta je idempotentna (sigurno je pokrenuti više puta).
set -euo pipefail

# ---------------------------------------------------------------- na serveru (kao root)
remote_main() {
  export DEBIAN_FRONTEND=noninteractive
  local dir="/opt/${1:?}" pubkey="${2:-}"

  echo "▶ paketi i sigurnosna ažuriranja"
  apt-get update -qq
  apt-get upgrade -y -qq
  apt-get install -y -qq ca-certificates curl gnupg ufw fail2ban unattended-upgrades rsync

  printf 'APT::Periodic::Update-Package-Lists "1";\nAPT::Periodic::Unattended-Upgrade "1";\n' > /etc/apt/apt.conf.d/20auto-upgrades

  echo "▶ korisnik deploy"
  id deploy >/dev/null 2>&1 || adduser --disabled-password --gecos '' deploy
  install -d -m 700 -o deploy -g deploy /home/deploy/.ssh
  touch /home/deploy/.ssh/authorized_keys
  # ključevi roota prelaze na deploy (+ opcionalno dodatni javni ključ)
  { cat /root/.ssh/authorized_keys 2>/dev/null || true; [ -n "$pubkey" ] && echo "$pubkey"; cat /home/deploy/.ssh/authorized_keys; } \
    | awk 'NF && !seen[$0]++' > /home/deploy/.ssh/authorized_keys.new
  mv /home/deploy/.ssh/authorized_keys.new /home/deploy/.ssh/authorized_keys
  chown deploy:deploy /home/deploy/.ssh/authorized_keys
  chmod 600 /home/deploy/.ssh/authorized_keys

  echo "▶ Docker Engine i compose plugin"
  if ! command -v docker >/dev/null 2>&1; then
    install -m 0755 -d /etc/apt/keyrings
    curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
    chmod a+r /etc/apt/keyrings/docker.asc
    # shellcheck disable=SC1091
    echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu $(. /etc/os-release && echo "$VERSION_CODENAME") stable" \
      > /etc/apt/sources.list.d/docker.list
    apt-get update -qq
    apt-get install -y -qq docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
  fi
  systemctl enable --now docker
  usermod -aG docker deploy

  echo "▶ swap 2 GB"
  if [ -z "$(swapon --show --noheadings)" ] && [ ! -f /swapfile ]; then
    fallocate -l 2G /swapfile
    chmod 600 /swapfile
    mkswap /swapfile >/dev/null
    swapon /swapfile
    grep -q '^/swapfile' /etc/fstab || echo '/swapfile none swap sw 0 0' >> /etc/fstab
  fi

  echo "▶ vatrozid (22, 80, 443)"
  ufw default deny incoming >/dev/null
  ufw default allow outgoing >/dev/null
  ufw allow 22/tcp >/dev/null
  ufw allow 80/tcp >/dev/null
  ufw allow 443/tcp >/dev/null
  ufw allow 443/udp >/dev/null
  ufw --force enable >/dev/null

  echo "▶ direktoriji $dir"
  install -d -o deploy -g deploy "$dir" "$dir/infra" "$dir/backups" "$dir/logs"
  # fail2ban se ne pokreće ako datoteka iz jaila ne postoji
  [ -e "$dir/logs/access.log" ] || install -m 600 /dev/null "$dir/logs/access.log"

  echo "▶ fail2ban (SSH i lozinka ispred admina)"
  # broje se samo pogrešne lozinke: prvi upit preglednika nema Authorization i ne računa se
  cat > /etc/fail2ban/filter.d/caddy-basic-auth.conf <<'CONF'
[Definition]
failregex = "request":\{"remote_ip":"<HOST>","remote_port":"\d+","client_ip":"[^"]*","proto":"[^"]*","method":"[^"]*","host":"[^"]*","uri":"/(?:admin|api)(?:[/?][^"]*)?","headers":\{.*"Authorization":\["REDACTED"\].*\},"bytes_read":\d+,.*"status":401[,}]
datepattern = "ts":{EPOCH}
CONF
  # promet prema containeru ne prolazi kroz INPUT, pa zabrana ide u Dockerov lanac DOCKER-USER
  cat > /etc/fail2ban/jail.d/caddy-basic-auth.conf <<CONF
[caddy-basic-auth]
enabled = true
backend = polling
filter = caddy-basic-auth
logpath = $dir/logs/access.log
maxretry = 10
findtime = 10m
bantime = 1h
action = iptables-allports[name=caddy, chain=DOCKER-USER, protocol=all]
CONF
  systemctl enable fail2ban
  systemctl restart fail2ban
}

# SSH se zaključava tek nakon što je provjereno da deploy može ući ključem
remote_harden() {
  cat > /etc/ssh/sshd_config.d/99-hardening.conf <<'CONF'
PasswordAuthentication no
KbdInteractiveAuthentication no
PermitRootLogin no
CONF
  sshd -t
  systemctl reload ssh
  echo "▶ SSH: prijava lozinkom i root isključeni"
}

case "${1:-}" in
  --remote) shift; remote_main "$@"; exit 0 ;;
  --harden) remote_harden; exit 0 ;;
esac

# ---------------------------------------------------------------- lokalno
cd "$(dirname "$0")/.."
PROJECT_NAME="$(sed -n 's/^PROJECT_NAME=//p' project.env)"
HOST="${1:-}"
[ -n "$HOST" ] || { echo "Upotreba: $0 <ip-ili-host>" >&2; exit 1; }
SSH_BIN="${SSH_BIN:-ssh}"
OPTS=(-o StrictHostKeyChecking=accept-new -o ConnectTimeout=15)
PUBKEY=""
for f in "${SSH_PUBKEY_FILE:-}" "$HOME/.ssh/id_ed25519.pub" "$HOME/.ssh/id_rsa.pub"; do
  [ -n "$f" ] && [ -f "$f" ] && { PUBKEY="$(cat "$f")"; break; }
done

echo "▶ bootstrap na root@$HOST"
"$SSH_BIN" "${OPTS[@]}" "root@$HOST" "bash -s -- --remote '$PROJECT_NAME' '$PUBKEY'" < scripts/vps-bootstrap.sh

echo "▶ provjera prijave kao deploy ključem"
if "$SSH_BIN" "${OPTS[@]}" -o BatchMode=yes "deploy@$HOST" 'docker ps >/dev/null && echo ok'; then
  "$SSH_BIN" "${OPTS[@]}" "root@$HOST" "bash -s -- --harden" < scripts/vps-bootstrap.sh
else
  echo "UPOZORENJE: deploy ne može ući ključem ili koristiti docker; SSH nije zaključan." >&2
  exit 1
fi

cat <<NEXT

Server je spreman. Sljedeći koraci:
  1. DNS: A zapisi za domenu i www prema IP-u servera
  2. cp .env.production.example .env.production  (popuni tajne i SMTP)
  3. u .env postavi DEPLOY_HOST=$HOST
  4. make deploy-env && make deploy
NEXT
