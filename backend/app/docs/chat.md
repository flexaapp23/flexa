# Chat Rooms (Design)

Overview:
- Per-game chat rooms with WebSocket real-time messaging.
- Stored in PostgreSQL: ChatRoom, Message, RoomMembership, ModerationLog.
- Messages are sent over WebSocket to `/ws/rooms/{room_id}` with a small JSON protocol.
- AI moderation runs asynchronously on each message and may flag/delete messages.

Schema:
- ChatRoom: id, name, game_id, is_public, created_at
- RoomMembership: id, room_id, user_id, role, created_at
- Message: id, room_id, user_id, content, metadata, is_deleted, created_at
- ModerationLog: id, message_id, room_id, user_id, action, reason, score, created_at

WebSocket contract (JSON):
- Client -> Server:
  - {"type":"message","user_id":<id>,"content":"..."}
- Server -> Client:
  - {"type":"message","id":<id>,"room_id":<id>,"user_id":<id>,"content":"...","created_at":"..."}
  - {"type":"moderation","message_id":<id>,"action":"delete","reason":"..."}

Security & Auth:
- WebSocket connections should be authenticated using bearer token / query param (token).
- For dev, the client may pass `user_id` in payload; production MUST derive identity from token.

Moderation:
- `app/services/moderation.py` schedules analyzes using provider in `app/services/llm_provider.py`.
- If flagged, message is marked deleted and a moderation log inserted; an event is broadcast to the room.

Scaling notes:
- Current `pubsub` is in-process only; for multiple workers use Redis pubsub or Postgres LISTEN/NOTIFY.
- Background moderation should be moved to a worker queue for high load (e.g., Celery / RQ / BullMQ).
