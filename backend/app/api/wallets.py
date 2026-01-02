from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session
from ..schemas.wallet import WalletRead, WalletAdjust
from ..crud import wallet as crud_w
from ..api.deps import get_current_user
from ..db.session import get_db
from ..core.rate_limit import check_rate_limit

router = APIRouter(prefix="/api/v1/wallet", tags=["wallet"])


@router.get("/", response_model=WalletRead)
def get_wallet(current_user=Depends(get_current_user), db: Session = Depends(get_db)):
    w = crud_w.get_wallet(db, current_user.id)
    if not w:
        w = crud_w.create_wallet_for_user(db, current_user.id)
    return w


@router.post("/add-mock", response_model=WalletRead)
def add_mock(request: Request, amount: int, current_user=Depends(get_current_user), db: Session = Depends(get_db)):
    check_rate_limit(request, limit=10)
    w = crud_w.adjust_wallet(db, current_user.id, amount)
    return w
