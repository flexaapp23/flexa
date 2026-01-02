from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from ..schemas.user import UserRead
from ..api.deps import get_current_user
from ..db.session import get_db

router = APIRouter(prefix="/api/v1/users", tags=["users"])


@router.get("/me", response_model=UserRead)
def me(current_user=Depends(get_current_user)):
    return current_user


@router.get("/{user_id}")
def read_user(user_id: int, db: Session = Depends(get_db)):
    user = db.query("users").filter_by(id=user_id).first()
    if not user:
        return None
    return user
