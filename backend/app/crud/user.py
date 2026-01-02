from sqlalchemy.orm import Session
from ..models.user import User
from ..core.security import hash_password


def get_user_by_email(db: Session, email: str):
    return db.query(User).filter(User.email == email).first()


def get_user(db: Session, user_id: int):
    return db.query(User).filter(User.id == user_id).first()


def create_user(db: Session, *, email: str, password: str, username: str | None = None):
    hashed = hash_password(password)
    user = User(email=email, hashed_password=hashed, username=username)
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


def authenticate_user(db: Session, email: str, password: str, verify_func):
    u = get_user_by_email(db, email)
    if not u:
        return None
    if not verify_func(password, u.hashed_password):
        return None
    return u
