from fastapi import APIRouter, Depends, Request, HTTPException
from sqlalchemy.orm import Session
from ..api.deps import get_current_user
from ..db.session import get_db
from ..services.arena_service import start_match, finish_match
from ..core.config import settings

router = APIRouter(prefix="/api/v1/arena", tags=["arena"])


def require_system(request: Request):
    token = request.headers.get("x-system-token")
    if not token or token != settings.SYSTEM_TOKEN:
        raise HTTPException(status_code=403, detail="system only")


@router.post("/start-match")
def api_start_match(tournament_id: int, player1_id: int, player2_id: int, db: Session = Depends(get_db), current_user=Depends(get_current_user), request: Request = None):
    # allow authenticated user to trigger but still require system token
    require_system(request)
    m = start_match(db, tournament_id, player1_id, player2_id)
    return {"match_id": m.id}


@router.post("/finish-match")
def api_finish_match(match_id: int, winner_id: int, prize: int | None = None, db: Session = Depends(get_db), request: Request = None):
    require_system(request)
    m = finish_match(db, match_id, winner_id, prize)
    return {"match_id": m.id, "winner": winner_id}
