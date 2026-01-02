from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class MatchCreate(BaseModel):
    player1_id: int
    player2_id: int
    scheduled_at: Optional[datetime] = None


class MatchRead(MatchCreate):
    id: int
    tournament_id: int
    result: Optional[str] = None

    class Config:
        orm_mode = True
