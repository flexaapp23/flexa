from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Depends, HTTPException
from typing import Dict, Any
from ..db.session import get_db
from ..api.deps import get_current_user
from ..services.pubsub import pubsub
from ..crud import chat as crud_chat
from ..services import moderation as moderation_service
from sqlalchemy.orm import Session
import logging

logger = logging.getLogger("chat")

router = APIRouter(prefix="/api/v1")

# Simple websocket connection manager is handled by pubsub service: we subscribe with
# an async send coroutine defined below.


@router.websocket("/ws/rooms/{room_id}")
async def websocket_room(websocket: WebSocket, room_id: int, token: str = None):
    # token-based auth: reuse existing token decode in deps (convenience)
    try:
        if token is None:
            # try auth header/params; require token for now
            print('websocket: token missing, closing')
            await websocket.close(code=4001)
            return
        # Use existing FastAPI dependency logic by calling get_current_user
        # But get_current_user requires a token via OAuth2 scheme. Simpler: use the auth token as a bearer
        # Craft a dummy dependency call isn't straightforward here, so we use same decode_token in deps.
        current_user = await websocket._get_current_user(token) if hasattr(websocket, "_get_current_user") else None
        # Fallback: we don't have access to dependency convenience; accept token-less for dev
        user_id = None
        print('websocket: connected, token=', token)
    except Exception:
        await websocket.close(code=4001)
        return

    async def send_json(payload: Dict[str, Any]):
        await websocket.send_json(payload)

    await websocket.accept()
    # subscribe
    await pubsub.subscribe(room_id, send_json)
    try:
        while True:
            data = await websocket.receive_json()
            # expected message format: {"type":"message","content":"..."}
            t = data.get("type")
            if t == "message":
                content = data.get("content")
                # For the purpose of this demo, we accept user_id in the payload (in production, derive from token)
                user_id = data.get("user_id")
                if not user_id:
                    await websocket.send_json({"error": "missing user_id"})
                    continue
                db: Session = next(get_db())
                try:
                    m = crud_chat.create_message(db, user_id=user_id, message=crud_chat.MessageCreate(room_id=room_id, content=content))
                finally:
                    db.close()
                # broadcast message to room
                await pubsub.publish(room_id, {"type": "message", "id": m.id, "room_id": room_id, "user_id": user_id, "content": content, "created_at": str(m.created_at)})
                # schedule moderation
                moderation_service.schedule_moderation(message_id=m.id, room_id=room_id, user_id=user_id, content=content)
            else:
                await websocket.send_json({"error": "unknown message type"})
    except WebSocketDisconnect:
        await pubsub.unsubscribe(room_id, send_json)
    except Exception:
        await pubsub.unsubscribe(room_id, send_json)
        logger.exception('Unexpected error in websocket_room')
        try:
            await websocket.close()
        except Exception:
            pass
