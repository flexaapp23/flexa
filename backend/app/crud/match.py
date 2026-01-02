from sqlalchemy.orm import Session
from ..models.match import Match


def create_match(db: Session, *, tournament_id: int, player1_id: int, player2_id: int, scheduled_at=None):
    m = Match(tournament_id=tournament_id, player1_id=player1_id, player2_id=player2_id, scheduled_at=scheduled_at)
    db.add(m)
    db.commit()
    db.refresh(m)
    return m


def list_matches(db: Session, tournament_id: int, skip: int = 0, limit: int = 100):
    return db.query(Match).filter(Match.tournament_id == tournament_id).offset(skip).limit(limit).all()


def get_match(db: Session, match_id: int):
    return db.query(Match).filter(Match.id == match_id).first()
