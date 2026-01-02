import time
from fastapi import Request, HTTPException
from starlette.status import HTTP_429_TOO_MANY_REQUESTS
from typing import Dict

# Simple in-memory rate limiter using fixed window per minute

class InMemoryRateLimiter:
    def __init__(self):
        # key -> (window_start_ts_min, count)
        self.store: Dict[str, tuple[int, int]] = {}

    def _now_min(self) -> int:
        return int(time.time() // 60)

    def is_allowed(self, key: str, limit: int) -> bool:
        window = self._now_min()
        v = self.store.get(key)
        if not v or v[0] != window:
            self.store[key] = (window, 1)
            return True
        if v[1] < limit:
            self.store[key] = (v[0], v[1] + 1)
            return True
        return False

rl = InMemoryRateLimiter()


def check_rate_limit(request: Request, *, limit: int):
    # key by client IP and route prefix
    client = request.client.host if request.client else "unknown"
    key = f"{client}:{request.url.path}"
    if not rl.is_allowed(key, limit):
        raise HTTPException(status_code=HTTP_429_TOO_MANY_REQUESTS, detail="Too many requests")
