import json
import logging
import os
from typing import Any, Dict, Optional

import httpx
from fastapi import FastAPI, HTTPException, Request, status
from fastapi.responses import JSONResponse
from pydantic import BaseModel
try:
    import importlib
    _dotenv = importlib.import_module('dotenv')
    _load_dotenv = getattr(_dotenv, 'load_dotenv', None)
    if _load_dotenv:
        _load_dotenv()
except Exception:
    # dotenv is optional at runtime; environment variables may be provided by the host
    pass

logger = logging.getLogger("pyproxy")
logging.basicConfig(level=logging.INFO)

BRIDGE_URL = os.getenv("BRIDGE_URL", "http://lmarena:8080")
OPENROUTER_ENDPOINT = os.getenv("OPENROUTER_ENDPOINT", "https://api.openrouter.ai/v1/chat/completions")
OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY", "")
USERS_FILE = os.getenv("USERS_FILE", "/config/users.json")
USERS_ENV = os.getenv("USERS")

app = FastAPI(title="LMArenaProxy (FastAPI)")

# Load users mapping (apiKey -> plan)
_users_map: Dict[str, str] = {}

try:
    if os.path.exists(USERS_FILE):
        with open(USERS_FILE, "r", encoding="utf-8") as f:
            _users_map = json.load(f)
            logger.info("Loaded users map from %s", USERS_FILE)
    elif USERS_ENV:
        _users_map = json.loads(USERS_ENV)
        logger.info("Loaded users map from USERS env")
    else:
        logger.info("No users map provided; defaulting all to 'free'")
except Exception as e:
    logger.warning("Failed to load users map: %s", e)


def get_plan_for_api_key(api_key: Optional[str], explicit_plan: Optional[str] = None) -> str:
    if explicit_plan:
        return explicit_plan.lower()
    if api_key and api_key in _users_map:
        return _users_map[api_key]
    return "free"


@app.get("/health")
async def health():
    return {"ok": True}


class CompletionRequest(BaseModel):
    model: Optional[str]
    messages: Optional[Any]
    # allow extra fields
    class Config:
        extra = "allow"


@app.post("/v1/chat/completions")
async def chat_completions(request: Request, payload: CompletionRequest):
    auth = request.headers.get("authorization", "")
    if not auth.lower().startswith("bearer "):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Missing Authorization header")
    api_key = auth.split(" ", 1)[1].strip()

    explicit_plan = request.headers.get("x-plan")
    plan = get_plan_for_api_key(api_key, explicit_plan)
    logger.info("Request plan=%s api_key=%s", plan, api_key[:6] if api_key else None)

    # Decide target
    if plan == "paid":
        if not OPENROUTER_API_KEY:
            raise HTTPException(status_code=500, detail="OPENROUTER API key not configured")
        headers = {"Authorization": f"Bearer {OPENROUTER_API_KEY}", "Content-Type": "application/json"}
        async with httpx.AsyncClient(timeout=120.0) as client:
            try:
                resp = await client.post(OPENROUTER_ENDPOINT, json=request._json if hasattr(request, "_json") else payload.dict(), headers=headers)
                resp.raise_for_status()
                return JSONResponse(status_code=resp.status_code, content=resp.json())
            except httpx.HTTPStatusError as e:
                logger.warning("OpenRouter returned non-200: %s", e)
                raise HTTPException(status_code=e.response.status_code, detail=e.response.text)
            except Exception as e:
                logger.exception("Error contacting OpenRouter: %s", e)
                raise HTTPException(status_code=500, detail=str(e))

    # default: route to Bridge
    target = f"{BRIDGE_URL.rstrip('/')}/v1/chat/completions"
    headers = {"Content-Type": "application/json", "x-forwarded-api-key": api_key}
    async with httpx.AsyncClient(timeout=120.0) as client:
        try:
            resp = await client.post(target, json=payload.dict(), headers=headers)
            resp.raise_for_status()
            return JSONResponse(status_code=resp.status_code, content=resp.json())
        except httpx.HTTPStatusError as e:
            logger.warning("Bridge returned non-200: %s", e)
            raise HTTPException(status_code=e.response.status_code, detail=e.response.text)
        except Exception as e:
            logger.exception("Error contacting Bridge: %s", e)
            raise HTTPException(status_code=500, detail=str(e))
