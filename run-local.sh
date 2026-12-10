#!/usr/bin/env bash
#
# run-local.sh — Run Dangde Games Studio locally without Docker.
#
# Usage:
#   ./run-local.sh [command]
#
# Commands:
#   start     Install deps if needed, then start the server   [default]
#   dev       Same, but with auto-reload (node --watch)
#   install   Only install dependencies
#   stop      Kill a previously started local server (by port)
#   help      Show this help
#
# Configuration (override via environment variables):
#   PORT      default: 8080     (port to listen on)
#   HOST      default: 0.0.0.0  (bind address; use 127.0.0.1 for local-only)
#
# Examples:
#   PORT=3000 ./run-local.sh
#   ./run-local.sh dev
#   HOST=127.0.0.1 PORT=8080 ./run-local.sh start
#
set -euo pipefail

PORT="${PORT:-8080}"
HOST="${HOST:-0.0.0.0}"

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

# ---------------------------------------------------------------------------
# Pretty output
# ---------------------------------------------------------------------------
if [ -t 1 ]; then
  C_RESET='\033[0m'; C_BLUE='\033[1;34m'; C_GREEN='\033[1;32m'
  C_YELLOW='\033[1;33m'; C_RED='\033[1;31m'; C_DIM='\033[2m'
else
  C_RESET=''; C_BLUE=''; C_GREEN=''; C_YELLOW=''; C_RED=''; C_DIM=''
fi
log()  { printf "${C_BLUE}▶${C_RESET} %s\n" "$*"; }
ok()   { printf "${C_GREEN}✔${C_RESET} %s\n" "$*"; }
warn() { printf "${C_YELLOW}⚠${C_RESET} %s\n" "$*"; }
err()  { printf "${C_RED}✘${C_RESET} %s\n" "$*" >&2; }
dim()  { printf "${C_DIM}%s${C_RESET}\n" "$*"; }

# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------
require_node() {
  if ! command -v node >/dev/null 2>&1; then
    err "Node.js tidak ditemukan. Pasang Node.js >= 18 dari https://nodejs.org/"
    exit 1
  fi
  local major
  major="$(node -p 'process.versions.node.split(".")[0]')"
  if [ "$major" -lt 18 ]; then
    err "Node.js ${major}.x terdeteksi, butuh >= 18."
    exit 1
  fi
  ok "Node.js $(node -v) terdeteksi."
}

install_deps() {
  if [ -d node_modules ] && [ -d node_modules/ws ]; then
    ok "Dependencies sudah terpasang."
    return 0
  fi
  log "Memasang dependencies (npm install)…"
  if [ -f package-lock.json ]; then
    npm ci --omit=dev --no-audit --no-fund || npm install --omit=dev --no-audit --no-fund
  else
    npm install --omit=dev --no-audit --no-fund
  fi
  ok "Dependencies terpasang."
}

port_busy() {
  if command -v lsof >/dev/null 2>&1; then
    lsof -nP -iTCP:"$PORT" -sTCP:LISTEN >/dev/null 2>&1
  else
    return 1
  fi
}

print_url() {
  local ip=""
  ip="$(hostname -I 2>/dev/null | awk '{print $1}')" || ip=""
  echo
  ok "Dangde Games Studio berjalan! 🎲"
  dim "  Lokal    : http://localhost:${PORT}"
  [ -n "$ip" ] && dim "  Jaringan : http://${ip}:${PORT}"
  echo
  dim "  Hentikan dengan Ctrl+C"
  echo
}

# ---------------------------------------------------------------------------
# Commands
# ---------------------------------------------------------------------------
cmd_install() {
  require_node
  install_deps
}

cmd_start() {
  require_node
  install_deps
  if port_busy; then
    warn "Port ${PORT} sedang dipakai. Setel port lain, mis: PORT=3000 ./run-local.sh"
    exit 1
  fi
  print_url
  log "Menjalankan server (PORT=${PORT}, HOST=${HOST})…"
  PORT="$PORT" HOST="$HOST" exec node server.js
}

cmd_dev() {
  require_node
  install_deps
  if port_busy; then
    warn "Port ${PORT} sedang dipakai. Setel port lain, mis: PORT=3000 ./run-local.sh dev"
    exit 1
  fi
  print_url
  log "Menjalankan server dalam mode watch (auto-reload)…"
  PORT="$PORT" HOST="$HOST" exec node --watch server.js
}

cmd_stop() {
  if ! port_busy; then
    warn "Tidak ada server yang berjalan di port ${PORT}."
    exit 0
  fi
  log "Menghentikan proses di port ${PORT}…"
  if command -v lsof >/dev/null 2>&1; then
    local pids
    pids="$(lsof -tiTCP:"$PORT" -sTCP:LISTEN || true)"
    [ -n "$pids" ] && kill $pids 2>/dev/null || true
    ok "Dihentikan."
  else
    err "lsof tidak tersedia; hentikan manual."
    exit 1
  fi
}

usage() {
  sed -n '2,26p' "$0" | sed 's/^# \{0,1\}//'
}

# ---------------------------------------------------------------------------
# Dispatch
# ---------------------------------------------------------------------------
case "${1:-start}" in
  start)   cmd_start ;;
  dev)     cmd_dev ;;
  install) cmd_install ;;
  stop)    cmd_stop ;;
  help|-h|--help) usage ;;
  *) err "Perintah tidak dikenal: $1"; echo; usage; exit 1 ;;
esac
