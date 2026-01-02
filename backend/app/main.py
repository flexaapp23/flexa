from fastapi import FastAPI, Request
from starlette.middleware.base import BaseHTTPMiddleware
from .db.session import init_db
from .api import auth, users, tournaments, matches, wallets
from .api import arena, chat
from .utils.logger import request_log, error_log
from .core.rate_limit import rl
from .core.config import settings

app = FastAPI(title="Flexa Backend (Flexa Local Test)")

# include routers
app.include_router(auth.router)
app.include_router(users.router)
app.include_router(tournaments.router)
app.include_router(matches.router)
app.include_router(wallets.router)
app.include_router(arena.router)
app.include_router(chat.router)


class RequestLoggingMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        try:
            request_log("request.start", path=request.url.path, method=request.method, client=request.client.host if request.client else "unknown")
            response = await call_next(request)
            request_log("request.end", path=request.url.path, status=response.status_code)
            return response
        except Exception as e:
            error_log("request.error", path=request.url.path, error=str(e))
            raise


app.add_middleware(RequestLoggingMiddleware)


# Ensure DB tables are created when the module is imported (useful for tests and dev)
try:
    init_db()
except Exception as e:
    error_log("db.init_failed", error=str(e))

@app.on_event("startup")
def on_startup():
    # create DB tables for local/test usage
    try:
        init_db()
    except Exception as e:
        error_log("db.init_failed", error=str(e))


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/rl/stats")
def get_rl_stats():
    # debug endpoint to inspect rate limiter (not for prod)
    return {"items": len(rl.store)}
