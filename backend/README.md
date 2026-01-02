# FastAPI backend (skeleton)

This is a minimal skeleton FastAPI application using PostgreSQL, SQLAlchemy, Alembic, and JWT-based auth.

Quick start (development):

1. Copy `.env.example` to `.env` and adjust values (the default uses SQLite dev.db).
2. Install deps: `pip install -r requirements.txt` (virtualenv recommended)
3. Run the app: `uvicorn app.main:app --reload --host 0.0.0.0 --port 8000` or use Docker Compose (`docker-compose up --build -d`)
4. Create DB tables and seed data (local):
   - run `python -c "from app.db.session import init_db; init_db()"`
   - run `python -m app.utils.seed` or `python -c "from app.db.session import SessionLocal; from app.utils.seed import seed; seed(SessionLocal())"`

4. Access the API: http://localhost:8000

Endpoints (skeleton):
- GET /health → ok
- POST /api/v1/auth/register { email, password, username? }
- POST /api/v1/auth/login { email, password } -> { access_token }
- GET /api/v1/users/me
- GET /api/v1/tournaments
- POST /api/v1/tournaments/join { tournament_id }
- GET /api/v1/tournaments/{id}
- POST /api/v1/arena/start-match (system only, header x-system-token)
- POST /api/v1/arena/finish-match (system only, header x-system-token)
- GET /api/v1/wallet
- POST /api/v1/wallet/add-mock?amount=10000

Notes:
- Rate limits: Auth endpoints 10 req/min per IP; Public API 50 req/min per IP (in-memory)
- Logs: simple request/error/audit logs to stdout
- Seed script available: `python -m app.utils.seed`
- Currency: Toman (integer amounts)

Notes:
- This is intentionally minimal; use Alembic for migrations and secrets for production.
