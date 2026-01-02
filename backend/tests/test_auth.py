import pytest
from httpx import AsyncClient

@pytest.mark.asyncio
async def test_register_and_login(tmp_path):
    from importlib import import_module
    app = import_module('app.main').app
    async with AsyncClient(app=app, base_url="http://test") as ac:
        r = await ac.post("/api/v1/auth/register", json={"email":"t1@example.com","password":"pw123"})
        assert r.status_code == 200
        r2 = await ac.post("/api/v1/auth/login", json={"email":"t1@example.com","password":"pw123"})
        assert r2.status_code == 200
        body = r2.json()
        assert "access_token" in body

