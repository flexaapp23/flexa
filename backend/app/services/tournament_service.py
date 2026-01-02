from sqlalchemy.orm import Session
from ..crud import tournament as crud_t
from ..crud import wallet as crud_w
from ..models.tournament import Tournament
from ..utils.logger import audit_log


def join_tournament(db: Session, user_id: int, tournament_id: int) -> Tournament:
    t = crud_t.get_tournament(db, tournament_id)
    if not t:
        raise ValueError("tournament_not_found")
    if getattr(t, "status", "pending") != "active":
        raise ValueError("tournament_not_active")
    # check capacity if attribute exists
    if hasattr(t, "capacity") and t.capacity is not None:
        # count participants table is not implemented in skeleton; skip enforcement for now
        pass

    # Deduct entry fee if present
    entry_fee = getattr(t, "entry_fee", 0)
    if entry_fee > 0:
        w = crud_w.get_wallet(db, user_id)
        if not w or w.balance < entry_fee:
            raise ValueError("insufficient_funds")
        # subtract
        crud_w.adjust_wallet(db, user_id, -entry_fee)

    audit_log("tournament.join", user_id=user_id, tournament_id=tournament_id)
    return t
