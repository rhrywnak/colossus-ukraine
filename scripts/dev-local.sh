#!/usr/bin/env bash
# dev-local.sh — run The Living Ledger on the Mac: the backend on 127.0.0.1:3303 and the
# frontend dev server on http://localhost:5373, which proxies /api to the backend.
#
#   ./scripts/dev-local.sh start    build and start both; logs in .dev-local/
#   ./scripts/dev-local.sh stop     stop both
#   ./scripts/dev-local.sh status   say what is running
#
# The walking skeleton has no database. When the first table arrives, this script also starts a
# local Postgres in podman, as colossus-lantern's dev-local.sh does.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
RUN_DIR="${ROOT}/.dev-local"
BACKEND_PORT=3303
FRONTEND_PORT=5373

pid_alive() { [ -f "$1" ] && kill -0 "$(cat "$1")" 2>/dev/null; }

start() {
  mkdir -p "${RUN_DIR}"
  if pid_alive "${RUN_DIR}/backend.pid" || pid_alive "${RUN_DIR}/frontend.pid"; then
    echo "Already running; ./scripts/dev-local.sh stop first."
    exit 1
  fi
  echo "Building the backend…"
  (cd "${ROOT}/backend" && cargo build --locked)
  # Each server is started as a plain command after `cd`, so `$!` is the server's own pid.
  # (`cd x && nohup y &` backgrounds the whole `&&` list in a forked shell; `$!` is then that
  # shell, and `stop` killed it while the server lived on.)
  (cd "${ROOT}/backend"
    UKRAINE_BIND_ADDR="127.0.0.1:${BACKEND_PORT}" \
      nohup ./target/debug/colossus-ukraine-backend >"${RUN_DIR}/backend.log" 2>&1 &
    echo $! >"${RUN_DIR}/backend.pid")
  if [ ! -d "${ROOT}/frontend/node_modules" ]; then
    (cd "${ROOT}/frontend" && npm ci --no-audit --no-fund)
  fi
  # Vite's own binary, not `npx vite`: npx starts Vite as a child that would outlive it.
  (cd "${ROOT}/frontend"
    nohup ./node_modules/.bin/vite --port "${FRONTEND_PORT}" --strictPort \
      >"${RUN_DIR}/frontend.log" 2>&1 &
    echo $! >"${RUN_DIR}/frontend.pid")
  for _ in $(seq 1 30); do
    if curl -fsS "http://127.0.0.1:${BACKEND_PORT}/health" >/dev/null 2>&1; then
      echo "Backend up on 127.0.0.1:${BACKEND_PORT}."
      echo "Open http://localhost:${FRONTEND_PORT}"
      return 0
    fi
    sleep 1
  done
  echo "The backend did not answer /health within 30 s; see ${RUN_DIR}/backend.log"
  exit 1
}

stop() {
  for name in frontend backend; do
    if pid_alive "${RUN_DIR}/${name}.pid"; then
      kill "$(cat "${RUN_DIR}/${name}.pid")" && echo "Stopped the ${name}."
    fi
    rm -f "${RUN_DIR}/${name}.pid"
  done
}

status() {
  for name in backend frontend; do
    if pid_alive "${RUN_DIR}/${name}.pid"; then echo "${name}: running"; else echo "${name}: stopped"; fi
  done
}

case "${1:-}" in
  start) start ;;
  stop) stop ;;
  status) status ;;
  *) echo "Usage: $0 start|stop|status"; exit 1 ;;
esac
