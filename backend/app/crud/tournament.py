from sqlalchemy.orm import Session
from ..models.tournament import Tournament


def create_tournament(db: Session, *, creator_id: int, name: str, description: str | None = None, start_at=None, end_at=None):
    t = Tournament(creator_id=creator_id, name=name, description=description, start_at=start_at, end_at=end_at)
    db.add(t)
    db.commit()
    db.refresh(t)
    return t


def list_tournaments(db: Session, skip: int = 0, limit: int = 100):
    return db.query(Tournament).offset(skip).limit(limit).all()


def get_tournament(db: Session, tournament_id: int):
    return db.query(Tournament).filter(Tournament.id == tournament_id).first()
