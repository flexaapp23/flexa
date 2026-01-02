from pydantic import BaseModel
from typing import Optional


class WalletRead(BaseModel):
    user_id: int
    balance: int

    class Config:
        orm_mode = True


class WalletAdjust(BaseModel):
    amount: int  # positive or negative (in minor units)
    reason: Optional[str] = None
