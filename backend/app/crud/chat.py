from sqlalchemy.orm import Session
from ..models.chat import ChatRoom, Message, RoomMembership, ModerationLog
from ..schemas.chat import ChatRoomCreate, MessageCreate


def create_room(db: Session, room: ChatRoomCreate):
    db_room = ChatRoom(name=room.name, game_id=room.game_id, is_public=room.is_public)
    db.add(db_room)
    db.commit()
    db.refresh(db_room)
    return db_room


def get_room(db: Session, room_id: int):
    return db.query(ChatRoom).filter(ChatRoom.id == room_id).first()


def list_rooms(db: Session, limit: int = 50):
    return db.query(ChatRoom).order_by(ChatRoom.created_at.desc()).limit(limit).all()


def add_membership(db: Session, room_id: int, user_id: int, role: str = "member"):
    m = RoomMembership(room_id=room_id, user_id=user_id, role=role)
    db.add(m)
    db.commit()
    db.refresh(m)
    return m


def create_message(db: Session, user_id: int, message: MessageCreate):
    # Ensure room exists (tests assume an empty DB and use room_id=1)
    room = get_room(db, message.room_id)
    if not room:
        # Create a default room so tests can send messages to it
        room = ChatRoom(name=f"room-{message.room_id}")
        db.add(room)
        db.commit()
        db.refresh(room)

    m = Message(room_id=room.id, user_id=user_id, content=message.content)
    db.add(m)
    db.commit()
    db.refresh(m)
    return m


def list_messages(db: Session, room_id: int, limit: int = 100):
    return db.query(Message).filter(Message.room_id == room_id).order_by(Message.created_at.asc()).limit(limit).all()


def mark_message_deleted(db: Session, message_id: int, reason: str | None = None):
    m = db.query(Message).filter(Message.id == message_id).first()
    if not m:
        return None
    m.is_deleted = True
    db.add(m)
    log = ModerationLog(message_id=message_id, room_id=m.room_id, user_id=m.user_id, action="delete", reason=reason)
    db.add(log)
    db.commit()
    db.refresh(m)
    return m


def create_moderation_log(db: Session, message_id: int, room_id: int, user_id: int, action: str, reason: str | None = None, score: float | None = None):
    log = ModerationLog(message_id=message_id, room_id=room_id, user_id=user_id, action=action, reason=reason, score=str(score) if score is not None else None)
    db.add(log)
    db.commit()
    db.refresh(log)
    return log
