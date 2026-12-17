#!/bin/sh
set -eu
tmp=$(mktemp -d)
VOZ_ARENA=1 VOZ_ARENA_DB="$tmp/test.db" python -m uvicorn app:app --host 127.0.0.1 --port 8376 --log-level warning &
pid=$!
trap 'kill "$pid" 2>/dev/null || true; wait "$pid" || true; rm -rf "$tmp"' EXIT
for i in $(seq 1 50);do
 kill -0 "$pid"
 if curl -fs http://127.0.0.1:8376/arena.html >/dev/null;then break;fi
 sleep 0.1
done
node tests/arena_flow.cjs
