from fastapi import APIRouter, Depends, HTTPException, status, Request
from sqlalchemy.orm import Session
from ..schemas.auth import UserCreate, UserLogin, Token
from ..crud import user as crud_user
from ..db.session import get_db
from ..core.security import verify_password, create_access_token
from ..core.rate_limit import check_rate_limit

router = APIRouter(prefix="/api/v1/auth", tags=["auth"])


@router.post("/register", response_model=dict)
def register(data: UserCreate, request: Request, db: Session = Depends(get_db)):
    check_rate_limit(request, limit=10)
    existing = crud_user.get_user_by_email(db, data.email)
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    u = crud_user.create_user(db, email=data.email, password=data.password, username=data.username)
    return {"id": u.id, "email": u.email}


@router.post("/login", response_model=Token)
def login(form_data: UserLogin, request: Request, db: Session = Depends(get_db)):
    check_rate_limit(request, limit=10)
    user = crud_user.get_user_by_email(db, form_data.email)
    if not user or not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Incorrect email or password")
    token = create_access_token(str(user.id))
    return {"access_token": token, "token_type": "bearer"}
