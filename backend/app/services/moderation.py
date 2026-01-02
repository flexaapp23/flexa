import asyncio
from ..services.llm_provider import llm_provider
from ..crud import chat as crud_chat
from ..db.session import SessionLocal
from ..services.pubsub import pubsub

# Simple background moderation worker that takes a message and runs moderation.
# For demo purposes we spawn an asyncio task per message; in production use a
# bounded worker queue or external worker system.

async def moderate_and_act(message_id: int, room_id: int, user_id: int, content: str):
    # run moderation
    res = llm_provider.moderate(content)
    flagged = res.get("flagged", False)
    reason = res.get("reason")
    score = res.get("score")

    if flagged:
        # mark deleted and write moderation log
        db = SessionLocal()
        try:
            crud_chat.create_moderation_log(db, message_id=message_id, room_id=room_id, user_id=user_id, action="delete", reason=reason, score=score)
            crud_chat.mark_message_deleted(db, message_id=message_id, reason=reason)
        finally:
            db.close()
        # broadcast moderation event
        await pubsub.publish(room_id, {"type": "moderation", "message_id": message_id, "action": "delete", "reason": reason})
    else:
        # optionally broadcast a pass event
        pass


def schedule_moderation(message_id: int, room_id: int, user_id: int, content: str):
    try:
        asyncio.create_task(moderate_and_act(message_id, room_id, user_id, content))
    except RuntimeError:
        # Not running in an async loop (e.g., during sync tests). Run in a background thread.
        loop = asyncio.new_event_loop()
        loop.run_until_complete(moderate_and_act(message_id, room_id, user_id, content))
