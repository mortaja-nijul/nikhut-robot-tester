#!/usr/bin/env bash
# Starts a fresh copy of both projects on this computer, then runs the command you give it. Example:
#   BANK_DIR=../bank JONAKI_DIR=../jonaki robot/local.sh npx playwright test
set -euo pipefail
: "${BANK_DIR:?Where is the bank project?}" "${JONAKI_DIR:?Where is the Jonaki project?}"
# An old server that still runs would be tested instead of the new one, so its port must be free.
for port in 4601 4602 4611 4612; do
  if (exec 3<>"/dev/tcp/localhost/$port") 2>/dev/null; then echo "Port $port is in use. Stop that program first." >&2; exit 1; fi
done
pids=()
trap 'for p in "${pids[@]}"; do kill -- "-$p" 2>/dev/null || true; done' EXIT
set -m # every server gets its own group, so its children stop with it
start() { # name folder user port page-port
  local db="postgres://$3:$3@localhost:5432/$1_nikhut"
  psql -q "postgres://$3:$3@localhost:5432/postgres" -c "DROP DATABASE IF EXISTS $1_nikhut" -c "CREATE DATABASE $1_nikhut"
  (cd "$2" && DATABASE_URL=$db npm run --silent db:seed >/dev/null)
  (cd "$2" && DATABASE_URL=$db PORT=$4 exec npx tsx server/index.ts >"$OLDPWD/.run/$1.log" 2>&1) & pids+=($!)
  python3 -m http.server "$5" -d "$2/dist/preview" >/dev/null 2>&1 & pids+=($!)
}
mkdir -p .run
start bank "$BANK_DIR" bank 4611 4601
start jonaki "$JONAKI_DIR" jonaki 4612 4602
# Without other addresses, the websites on this computer are tested too.
export BANK_URL=${BANK_URL:-http://localhost:4601} JONAKI_URL=${JONAKI_URL:-http://localhost:4602} BANK_SERVER=http://localhost:4611 JONAKI_SERVER=http://localhost:4612
for port in 4611 4612; do for _ in $(seq 40); do curl -sf --noproxy localhost "localhost:$port/api/health" >/dev/null && break; sleep 0.5; done; done
"$@"
