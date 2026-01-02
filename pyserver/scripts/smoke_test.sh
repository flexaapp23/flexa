#!/usr/bin/env bash
set -euo pipefail

ROOT=${ROOT:-$(cd "$(dirname "$0")/.." && pwd)}
PROXY_URL=${PROXY_URL:-http://localhost:3000}
API_KEY=${API_KEY:-free-test-key}

echo "Checking health: $PROXY_URL/health"
curl -sS "$PROXY_URL/health" | jq || true

echo "Sending sample completions request"
curl -sS -X POST "$PROXY_URL/v1/chat/completions" \
  -H "Authorization: Bearer $API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"model":"gpt","messages":[{"role":"user","content":"Hello from smoke test"}]}' | jq || true
