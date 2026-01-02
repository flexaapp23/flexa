from sqlalchemy.orm import Session
from ..models.match import Match
from ..models.transaction import Transaction
from ..crud import match as crud_m
from ..crud import wallet as crud_w
from ..utils.logger import audit_log


def start_match(db: Session, tournament_id: int, player1_id: int, player2_id: int) -> Match:
    m = crud_m.create_match(db, tournament_id=tournament_id, player1_id=player1_id, player2_id=player2_id, scheduled_at=None)
    audit_log("arena.start", match_id=m.id, tournament_id=tournament_id, p1=player1_id, p2=player2_id)
    return m


def finish_match(db: Session, match_id: int, winner_id: int, prize_amount: int | None = None):
    m = crud_m.get_match(db, match_id)
    if not m:
        raise ValueError("match_not_found")
    m.result = str(winner_id)
    db.add(m)
    # award prize if provided
    if prize_amount and prize_amount > 0:
        crud_w.adjust_wallet(db, winner_id, prize_amount)
        tx = Transaction(user_id=winner_id, amount=prize_amount, type="prize", note=f"match:{match_id}")
        db.add(tx)
    db.commit()
    audit_log("arena.finish", match_id=match_id, winner_id=winner_id, prize=prize_amount)
    return m
