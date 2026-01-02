from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class TournamentCreate(BaseModel):
    name: str
    description: Optional[str] = None
    start_at: Optional[datetime] = None
    end_at: Optional[datetime] = None
    entry_fee: Optional[int] = 0
    capacity: Optional[int] = None


class TournamentRead(TournamentCreate):
    id: int
    creator_id: int
    created_at: datetime
    status: str

    class Config:
        orm_mode = True
