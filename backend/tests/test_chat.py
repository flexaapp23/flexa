import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_chat_ws_roundtrip():
    # This test just ensures the WS endpoint is reachable and basic send/receive works.
    with client.websocket_connect("/api/v1/ws/rooms/1?token=dev") as ws:
        # send a message (user_id is required by current implementation)
        ws.send_json({"type": "message", "user_id": 1, "content": "hello from test"})
        data = ws.receive_json()
        assert data.get("type") == "message"
        assert data.get("content") == "hello from test"
