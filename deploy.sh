#!/usr/bin/env bash
#
# deploy.sh — Build & run Dangde Games Studio in a Docker container.
#
# Usage:
#   ./deploy.sh [command]
#
# Commands:
#   up        Build the image and (re)start the container   [default]
#   rebuild   Force a clean rebuild (no cache) and restart
#   down      Stop and remove the container
#   restart   Restart the running container
#   logs      Tail the container logs
#   status    Show container + health status
#   health    Curl the /healthz endpoint
#   port      Print the host port that would be used (no deploy)
#   shell     Open a shell inside the container
#   clean     Remove container AND image
#
# Configuration (override via environment variables):
#   IMAGE_NAME        default: dangde-games-studio
#   IMAGE_TAG         default: latest
#   CONTAINER_NAME    default: dangde-games-studio
#   HOST_PORT         default: 8090   (preferred host port; auto-bumps if busy)
#   CONTAINER_PORT    default: 8090   (port the app listens on inside the container)
#   AUTO_PORT         default: true   (if HOST_PORT is busy, pick the next free port)
#   PORT_SCAN_LIMIT   default: 50     (how many ports to try when auto-bumping)
#   HOST_BIND         default: (all)  e.g. 127.0.0.1 to bind localhost only
#   RESTART_POLICY    default: unless-stopped
#   ENV_FILE          optional path to an env file passed with --env-file
#   DOCKER_NETWORK    optional existing docker network to attach
#
# Examples:
#   ./deploy.sh up                                  # tries 8090, else next free port
#   HOST_PORT=80 ./deploy.sh up
#   AUTO_PORT=false HOST_PORT=80 ./deploy.sh up     # fail fast if 80 is taken
#   HOST_BIND=127.0.0.1 ./deploy.sh up              # bind to localhost only
#   ./deploy.sh port                                # just print the chosen port
#
set -euo pipefail

# ---------------------------------------------------------------------------
# Config
# ---------------------------------------------------------------------------
IMAGE_NAME="${IMAGE_NAME:-dangde-games-studio}"
IMAGE_TAG="${IMAGE_TAG:-latest}"
IMAGE="${IMAGE_NAME}:${IMAGE_TAG}"
CONTAINER_NAME="${CONTAINER_NAME:-dangde-games-studio}"
HOST_PORT="${HOST_PORT:-8090}"
CONTAINER_PORT="${CONTAINER_PORT:-8090}"
AUTO_PORT="${AUTO_PORT:-true}"
PORT_SCAN_LIMIT="${PORT_SCAN_LIMIT:-50}"
HOST_BIND="${HOST_BIND:-}"
RESTART_POLICY="${RESTART_POLICY:-unless-stopped}"
ENV_FILE="${ENV_FILE:-}"
DOCKER_NETWORK="${DOCKER_NETWORK:-}"

# Resolved at runtime (may differ from HOST_PORT when auto-bumping).
EFFECTIVE_HOST_PORT=""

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
# Docker helpers
# ---------------------------------------------------------------------------
require_docker() {
  if ! command -v docker >/dev/null 2>&1; then
    err "Docker tidak ditemukan. Pasang Docker terlebih dahulu: https://docs.docker.com/engine/install/"
    exit 1
  fi
  if ! docker info >/dev/null 2>&1; then
    err "Docker daemon tidak berjalan atau tidak dapat diakses (coba pakai sudo?)."
    exit 1
  fi
}

container_exists() { docker ps -a --format '{{.Names}}' | grep -qx "$CONTAINER_NAME"; }
container_running() { docker ps --format '{{.Names}}' | grep -qx "$CONTAINER_NAME"; }

remove_container() {
  if container_exists; then
    log "Menghapus container lama '$CONTAINER_NAME'…"
    docker rm -f "$CONTAINER_NAME" >/dev/null
    ok "Container lama dihapus."
  fi
}

# Host port published by our own running container (empty if not running).
container_host_port() {
  docker port "$CONTAINER_NAME" "$CONTAINER_PORT" 2>/dev/null | head -1 | sed -E 's/.*:([0-9]+)$/\1/'
}

# ---------------------------------------------------------------------------
# Port detection
# ---------------------------------------------------------------------------

# True (0) if something is listening on the host port.
host_port_listening() {
  local port="$1"
  if command -v ss >/dev/null 2>&1; then
    ss -ltn 2>/dev/null | awk 'NR>1 {print $4}' | grep -qE "[:.]${port}$" && return 0
    return 1
  fi
  if command -v lsof >/dev/null 2>&1; then
    lsof -nP -iTCP:"${port}" -sTCP:LISTEN >/dev/null 2>&1 && return 0
    return 1
  fi
  if command -v netstat >/dev/null 2>&1; then
    netstat -ltn 2>/dev/null | awk '{print $4}' | grep -qE "[:.]${port}$" && return 0
    return 1
  fi
  if command -v nc >/dev/null 2>&1; then
    nc -z 127.0.0.1 "${port}" >/dev/null 2>&1 && return 0
    return 1
  fi
  return 1 # cannot determine; assume free
}

# Combined check: host listener OR a Docker container already publishing the port.
port_in_use() {
  local port="$1"
  if host_port_listening "$port"; then return 0; fi
  if docker ps --format '{{.Ports}}' 2>/dev/null | grep -qE "(^|[^0-9])${port}->"; then return 0; fi
  return 1
}

# Echo a usable host port on stdout (all human logs go to stderr).
resolve_host_port() {
  local preferred="${1:-$HOST_PORT}"

  if ! [[ "$preferred" =~ ^[0-9]+$ ]] || [ "$preferred" -lt 1 ] || [ "$preferred" -gt 65535 ]; then
    printf "${C_YELLOW}⚠${C_RESET} HOST_PORT='%s' tidak valid; memakai 8090 sebagai awal.\n" "$preferred" >&2
    preferred=8090
  fi

  if ! port_in_use "$preferred"; then
    echo "$preferred"
    return 0
  fi

  if [ "$AUTO_PORT" != "true" ]; then
    printf "${C_RED}✘${C_RESET} Port %s sudah dipakai (AUTO_PORT=false).\n" "$preferred" >&2
    return 1
  fi

  printf "${C_YELLOW}⚠${C_RESET} Port %s sudah dipakai. Mencari port bebas…\n" "$preferred" >&2
  local p=$((preferred + 1))
  local end=$((preferred + PORT_SCAN_LIMIT))
  while [ "$p" -le "$end" ] && [ "$p" -le 65535 ]; do
    if ! port_in_use "$p"; then
      printf "${C_GREEN}✔${C_RESET} Port bebas ditemukan: %s\n" "$p" >&2
      echo "$p"
      return 0
    fi
    p=$((p + 1))
  done

  printf "${C_RED}✘${C_RESET} Tidak ada port bebas antara %s–%s. Setel HOST_PORT manual.\n" "$preferred" "$end" >&2
  return 1
}

# ---------------------------------------------------------------------------
# Build / run
# ---------------------------------------------------------------------------
build_image() {
  local cache_args=()
  [ "${1:-}" = "no-cache" ] && cache_args=(--no-cache)
  log "Membangun image '$IMAGE'…"
  # ${arr[@]+...} keeps bash 3.2 (macOS) happy under `set -u` with empty arrays.
  docker build ${cache_args[@]+"${cache_args[@]}"} -t "$IMAGE" .
  ok "Image '$IMAGE' siap."
}

run_container() {
  local net_args=(); local env_args=()
  [ -n "$DOCKER_NETWORK" ] && net_args=(--network "$DOCKER_NETWORK")
  [ -n "$ENV_FILE" ] && [ -f "$ENV_FILE" ] && env_args=(--env-file "$ENV_FILE")

  local publish="${EFFECTIVE_HOST_PORT}:${CONTAINER_PORT}"
  [ -n "$HOST_BIND" ] && publish="${HOST_BIND}:${EFFECTIVE_HOST_PORT}:${CONTAINER_PORT}"

  log "Menjalankan container '$CONTAINER_NAME' di ${HOST_BIND:+${HOST_BIND}:}${EFFECTIVE_HOST_PORT} → ${CONTAINER_PORT}…"
  docker run -d \
    --name "$CONTAINER_NAME" \
    --restart "$RESTART_POLICY" \
    -p "$publish" \
    -e "PORT=${CONTAINER_PORT}" \
    -e "HOST=0.0.0.0" \
    ${net_args[@]+"${net_args[@]}"} \
    ${env_args[@]+"${env_args[@]}"} \
    "$IMAGE" >/dev/null
  ok "Container berjalan."
}

wait_for_health() {
  local port="${1:-${EFFECTIVE_HOST_PORT:-$HOST_PORT}}"
  log "Menunggu aplikasi siap di port ${port}…"
  local tries=0 max=30
  while [ "$tries" -lt "$max" ]; do
    if command -v curl >/dev/null 2>&1; then
      if curl -fsS "http://127.0.0.1:${port}/healthz" >/dev/null 2>&1; then
        ok "Aplikasi sehat & siap menerima koneksi."
        return 0
      fi
    else
      local state
      state="$(docker inspect -f '{{if .State.Health}}{{.State.Health.Status}}{{else}}{{.State.Status}}{{end}}' "$CONTAINER_NAME" 2>/dev/null || echo unknown)"
      [ "$state" = "healthy" ] && { ok "Container sehat."; return 0; }
      [ "$state" = "running" ] || [ "$state" = "starting" ] && { sleep 1; tries=$((tries+1)); continue; }
    fi
    sleep 1
    tries=$((tries+1))
  done
  warn "Aplikasi belum merespons setelah ${max}s. Cek log dengan: ./deploy.sh logs"
}

print_summary() {
  local port="${1:-${EFFECTIVE_HOST_PORT:-$HOST_PORT}}"
  local host_ip
  host_ip="$(hostname -I 2>/dev/null | awk '{print $1}')" || host_ip=""
  echo
  ok "Dangde Games Studio berhasil di-deploy! 🎲"
  echo
  dim "  Container : ${CONTAINER_NAME}"
  dim "  Image     : ${IMAGE}"
  dim "  Port host : ${port} → container ${CONTAINER_PORT}"
  dim "  Lokal     : http://localhost:${port}"
  [ -n "$host_ip" ] && dim "  Jaringan  : http://${host_ip}:${port}"
  echo
  dim "  Log   : ./deploy.sh logs"
  dim "  Stop  : ./deploy.sh down"
  echo
}

# ---------------------------------------------------------------------------
# Commands
# ---------------------------------------------------------------------------
cmd_up() {
  require_docker
  build_image
  remove_container
  EFFECTIVE_HOST_PORT="$(resolve_host_port "$HOST_PORT")" || exit 1
  run_container
  wait_for_health "$EFFECTIVE_HOST_PORT"
  print_summary "$EFFECTIVE_HOST_PORT"
}

cmd_rebuild() {
  require_docker
  build_image no-cache
  remove_container
  EFFECTIVE_HOST_PORT="$(resolve_host_port "$HOST_PORT")" || exit 1
  run_container
  wait_for_health "$EFFECTIVE_HOST_PORT"
  print_summary "$EFFECTIVE_HOST_PORT"
}

cmd_down() {
  require_docker
  remove_container
  ok "Selesai."
}

cmd_restart() {
  require_docker
  if ! container_exists; then
    warn "Container belum ada. Menjalankan deploy baru…"
    cmd_up
    return
  fi
  log "Me-restart '$CONTAINER_NAME'…"
  docker restart "$CONTAINER_NAME" >/dev/null
  local port; port="$(container_host_port || true)"
  [ -z "$port" ] && port="$HOST_PORT"
  wait_for_health "$port"
  ok "Container di-restart. Port: ${port}"
}

cmd_logs() {
  require_docker
  container_exists || { err "Container '$CONTAINER_NAME' tidak ditemukan."; exit 1; }
  docker logs -f --tail 200 "$CONTAINER_NAME"
}

cmd_status() {
  require_docker
  if ! container_exists; then
    warn "Container '$CONTAINER_NAME' tidak ditemukan."
    exit 0
  fi
  docker ps -a --filter "name=^/${CONTAINER_NAME}$" \
    --format 'table {{.Names}}\t{{.Image}}\t{{.Status}}\t{{.Ports}}'
}

cmd_health() {
  require_docker
  command -v curl >/dev/null 2>&1 || { err "curl tidak tersedia."; exit 1; }
  local port; port="$(container_host_port || true)"
  [ -z "$port" ] && port="$HOST_PORT"
  curl -fsS "http://127.0.0.1:${port}/healthz" && echo " ✔ sehat" || { err "Tidak sehat."; exit 1; }
}

# Preview the host port that would be used (no deploy). Works without a daemon.
cmd_port() {
  resolve_host_port "$HOST_PORT" || exit 1
}

cmd_shell() {
  require_docker
  container_running || { err "Container tidak berjalan."; exit 1; }
  docker exec -it "$CONTAINER_NAME" sh
}

cmd_clean() {
  require_docker
  remove_container
  if docker image inspect "$IMAGE" >/dev/null 2>&1; then
    log "Menghapus image '$IMAGE'…"
    docker rmi "$IMAGE" >/dev/null 2>&1 || warn "Image masih dipakai image lain."
  fi
  ok "Bersih."
}

usage() {
  sed -n '2,44p' "$0" | sed 's/^# \{0,1\}//'
}

# ---------------------------------------------------------------------------
# Dispatch
# ---------------------------------------------------------------------------
case "${1:-up}" in
  up)      cmd_up ;;
  rebuild) cmd_rebuild ;;
  down)    cmd_down ;;
  restart) cmd_restart ;;
  logs)    cmd_logs ;;
  status)  cmd_status ;;
  health)  cmd_health ;;
  port)    cmd_port ;;
  shell)   cmd_shell ;;
  clean)   cmd_clean ;;
  help|-h|--help) usage ;;
  *) err "Perintah tidak dikenal: $1"; echo; usage; exit 1 ;;
esac
