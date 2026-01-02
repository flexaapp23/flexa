#!/usr/bin/env bash
set -euo pipefail

echo "Running simple smoke tests against http://localhost:8000"

# register
curl -sS -X POST http://localhost:8000/auth/register -H "Content-Type: application/json" -d '{"email":"dev1@example.com","password":"password123"}'
# login
token=$(curl -sS -X POST http://localhost:8000/auth/token -H "Content-Type: application/json" -d '{"email":"dev1@example.com","password":"password123"}' | jq -r '.access_token')
if [ -z "$token" ]; then
  echo "Login failed"; exit 1
fi

# access protected
curl -sS -H "Authorization: Bearer $token" http://localhost:8000/users/me | jq

echo "Smoke test OK"
