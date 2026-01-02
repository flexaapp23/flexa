# LMArenaBridge + Proxy (Docker)

This workspace adds a small Express proxy that exposes a single consistent API and routes requests either to a local LMArenaBridge or to a paid OpenRouter API depending on the user's plan.

Files added:
- `server/` - Node/Express proxy (legacy)
  - `index.js` - core logic
  - `Dockerfile` - server container
  - `.env.example` - example env
- `pyserver/` - FastAPI (Python) proxy skeleton
  - `main.py` - FastAPI app and routing
  - `requirements.txt`, `Dockerfile`, `.env.example`
- `bridge/` - Dockerfile to clone and run CloudWaddie/LMArenaBridge (build clones upstream at build time)
- `docker-compose.yml` - runs `lmarena` and `pyproxy` services
- `users.example.json` - sample API key -> plan mapping to mount into `/config/users.json`
- `bootstrap.sh` - manual setup script for non-docker usage

How it works
1. Clients call POST `/v1/chat/completions` on the proxy (e.g. `http://<host>:3000/v1/chat/completions`) with `Authorization: Bearer <apiKey>`.
2. Proxy looks up plan for `<apiKey>` from an optional mounted `users.json` or `USERS` env mapping. If plan is `paid`, request is forwarded to the configured OpenRouter endpoint; otherwise it is forwarded to the LMArenaBridge service.

Quick start with Docker (recommended)

1. Copy `.env.example` to `.env` and set `OPENROUTER_API_KEY` and `OPENROUTER_ENDPOINT` if you want to enable paid routing.

   NOTE: For security, set LLM/moderation API keys in backend-only files (e.g., `backend/.env`, `server/.env` or `pyserver/.env`) and do NOT store secret keys in the project's root `.env` which is used by the front-end.
2. Optionally prepare a `users.json` to map api keys to plans (e.g. `{ "paid-api-key": "paid" }`) and mount it at `/config/users.json` with the compose config or by editing `docker-compose.yml` to add a volume for `proxy`.
3. Start services:

   docker-compose up --build -d

If Docker isn't available or you prefer running just the FastAPI proxy locally for testing, you can run:

  # install environment (python 3.10+)
  cd pyserver
  python -m venv .venv
  . .venv/bin/activate
  pip install -r requirements.txt
  uvicorn main:app --host 0.0.0.0 --port 3000

If you want to enable the experimental anti-bot fix flag in the bridge container, edit `docker-compose.yml` and add e.g.:

    environment:
      - LM_ARENA_EXPERIMENTAL_ANTIBOT=true

Then restart with: `docker-compose up -d --build`

Quick verification (after starting proxy and bridge):

  # make executable: chmod +x pyserver/scripts/smoke_test.sh
  ./pyserver/scripts/smoke_test.sh

Create a zip package to send to a remote server or keep privately:

  ./make-zip.sh
  # result will be lmarena-proxy-<timestamp>.zip

4. Example requests:

  curl -X POST http://localhost:3000/v1/chat/completions \
    -H "Authorization: Bearer free-test-key" \
    -H "Content-Type: application/json" \
    -d '{"model":"gpt","messages":[{"role":"user","content":"Hello"}]}'

Notes & security
- Keep `OPENROUTER_API_KEY` secret (set in repo secrets / server env, not committed). The repo example uses env vars for this purpose.
- By default the proxy uses a very small in-memory users map; for production use a proper auth + plan service.
- The bridge image clones a public GitHub repo at build time. If you need to pin a commit or use a private fork, update the Dockerfile accordingly.

If you want, I can:
- Add a systemd unit example for running without Docker
- Add a small TypeScript rewrite of the proxy with stricter validation
- Add optional API rate-limiting and usage accounting

Tell me which you want next and I will add it.