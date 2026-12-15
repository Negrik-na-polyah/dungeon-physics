#!/usr/bin/env bash
# Serve the static site on loopback and expose it through a cloudflared quick tunnel.
# The printed https://*.trycloudflare.com URL is temporary: it dies with this process.
# Usage: scripts/serve-public.sh [port]
set -euo pipefail

PORT="${1:-8138}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
LOG="${TMPDIR:-/tmp}/dp-cloudflared.log"
CF="${CLOUDFLARED_BIN:-$(command -v cloudflared || echo /opt/data/bin/cloudflared)}"

( cd "$ROOT" && exec python3 -m http.server "$PORT" --bind 127.0.0.1 ) &
HTTP_PID=$!
"$CF" tunnel --no-autoupdate --url "http://127.0.0.1:$PORT" >"$LOG" 2>&1 &
CF_PID=$!
trap 'kill "$HTTP_PID" "$CF_PID" 2>/dev/null || true' EXIT

for _ in $(seq 1 30); do
  URL="$(grep -oE 'https://[a-z0-9-]+\.trycloudflare\.com' "$LOG" | head -1 || true)"
  if [ -n "$URL" ]; then
    echo "$URL"
    wait "$CF_PID"
    exit 0
  fi
  sleep 1
done

echo "cloudflared did not print a URL, see $LOG" >&2
exit 1
