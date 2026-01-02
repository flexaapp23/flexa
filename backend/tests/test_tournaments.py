import pytest
from httpx import AsyncClient
from app.db.session import SessionLocal
from app.utils.seed import seed

@pytest.mark.asyncio
async def test_list_tournaments(tmp_path):
    # ensure seed data present
    db = SessionLocal()
    seed(db)
    from importlib import import_module
    app = import_module('app.main').app
    async with AsyncClient(app=app, base_url="http://test") as ac:
        r = await ac.get("/api/v1/tournaments")
        assert r.status_code == 200
        assert isinstance(r.json(), list)
