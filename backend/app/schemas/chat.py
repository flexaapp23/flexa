from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class ChatRoomBase(BaseModel):
    name: str
    game_id: Optional[str] = None
    is_public: bool = True


class ChatRoomCreate(ChatRoomBase):
    pass


class ChatRoomRead(ChatRoomBase):
    id: int
    created_at: datetime

    class Config:
        orm_mode = True


class MessageCreate(BaseModel):
    room_id: int
    content: str


class MessageRead(BaseModel):
    id: int
    room_id: int
    user_id: int
    content: str
    metadata: Optional[dict] = None
    is_deleted: bool
    created_at: datetime

    class Config:
        orm_mode = True


class ModerationResult(BaseModel):
    flagged: bool
    action: Optional[str] = None
    reason: Optional[str] = None
    score: Optional[float] = None
