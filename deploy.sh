#!/usr/bin/env bash
#
# deploy.sh — Build & run Dangde Games Studio in a Docker container.
#
# Usage:
#   ./deploy.sh [command]
#
# Commands:
#   up        Build the image and (re)start the container  [default]
#   rebuild   Force a clean rebuild (no cache) and restart
#   down      Stop and remove the container
#   restart   Restart the running container
#   logs      Tail the container logs
#   status    Show container + health status
#   health    Curl the /healthz endpoint
#   shell     Open a shell inside the container
#   clean     Remove container AND image
#
# Configuration (override via environment variables):
#   IMAGE_NAME        default: dangde-games-studio
#   IMAGE_TAG         default: latest
#   CONTAINER_NAME    default: dangde-games-studio
#   HOST_PORT         default: 8080      (port exposed on the host/server)
#   CONTAINER_PORT    default: 8080      (port the app listens on inside the container)
#   RESTART_POLICY    default: unless-stopped
#   ENV_FILE          optional path to an env file passed with --env-file
#   DOCKER_NETWORK    optional existing docker network to attach
#
# Examples:
#   HOST_PORT=80 ./deploy.sh up
#   ./deploy.sh logs
#   ENV_FILE=.env HOST_PORT=3000 ./deploy.sh up
#
set -euo pipefail

# ---------------------------------------------------------------------------
# Config
# ---------------------------------------------------------------------------
IMAGE_NAME="${IMAGE_NAME:-dangde-games-studio}"
IMAGE_TAG="${IMAGE_TAG:-latest}"
IMAGE="${IMAGE_NAME}:${IMAGE_TAG}"
CONTAINER_NAME="${CONTAINER_NAME:-dangde-games-studio}"
HOST_PORT="${HOST_PORT:-8080}"
CONTAINER_PORT="${CONTAINER_PORT:-8080}"
RESTART_POLICY="${RESTART_POLICY:-unless-stopped}"
ENV_FILE="${ENV_FILE:-}"
DOCKER_NETWORK="${DOCKER_NETWORK:-}"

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

  log "Menjalankan container '$CONTAINER_NAME' di port host ${HOST_PORT} → ${CONTAINER_PORT}…"
  docker run -d \
    --name "$CONTAINER_NAME" \
    --restart "$RESTART_POLICY" \
    -p "${HOST_PORT}:${CONTAINER_PORT}" \
    -e "PORT=${CONTAINER_PORT}" \
    -e "HOST=0.0.0.0" \
    ${net_args[@]+"${net_args[@]}"} \
    ${env_args[@]+"${env_args[@]}"} \
    "$IMAGE" >/dev/null
  ok "Container berjalan."
}

wait_for_health() {
  log "Menunggu aplikasi siap…"
  local tries=0 max=30
  while [ "$tries" -lt "$max" ]; do
    if command -v curl >/dev/null 2>&1; then
      if curl -fsS "http://127.0.0.1:${HOST_PORT}/healthz" >/dev/null 2>&1; then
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
  local host_ip
  host_ip="$(hostname -I 2>/dev/null | awk '{print $1}')" || host_ip=""
  echo
  ok "Dangde Games Studio berhasil di-deploy! 🎲"
  echo
  dim "  Container : ${CONTAINER_NAME}"
  dim "  Image     : ${IMAGE}"
  dim "  Lokal     : http://localhost:${HOST_PORT}"
  [ -n "$host_ip" ] && dim "  Jaringan  : http://${host_ip}:${HOST_PORT}"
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
  run_container
  wait_for_health
  print_summary
}

cmd_rebuild() {
  require_docker
  build_image no-cache
  remove_container
  run_container
  wait_for_health
  print_summary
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
  wait_for_health
  ok "Container di-restart."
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
  curl -fsS "http://127.0.0.1:${HOST_PORT}/healthz" && echo " ✔ sehat" || { err "Tidak sehat."; exit 1; }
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
  sed -n '2,40p' "$0" | sed 's/^# \{0,1\}//'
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
  shell)   cmd_shell ;;
  clean)   cmd_clean ;;
  help|-h|--help) usage ;;
  *) err "Perintah tidak dikenal: $1"; echo; usage; exit 1 ;;
esac
