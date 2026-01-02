FastAPI Proxy for LMArenaBridge

Quick start (Docker):

1. Copy `.env.example` to `.env` at repo root or pass env vars to docker-compose.
2. Ensure `docker-compose.yml` uses `pyproxy` (already configured).
3. Start with `docker-compose up --build -d pyproxy lmarena` (or `docker-compose up --build -d` to bring everything up).

Endpoints:
- GET /health
- POST /v1/chat/completions (Authorization: Bearer <apiKey>)

Notes:
- Map apiKey to plan via `users.json` (mount to `/config/users.json`) or `USERS` env.
- Paid plan forwards to OPENROUTER_ENDPOINT using `OPENROUTER_API_KEY`. Set the key in a backend-only env file (e.g., `pyserver/.env` or `backend/.env`) and do **not** commit it to the repo.
