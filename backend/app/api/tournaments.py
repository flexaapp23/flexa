from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session
from ..schemas.tournament import TournamentCreate, TournamentRead
from ..crud import tournament as crud_t
from ..api.deps import get_current_user
from ..db.session import get_db
from ..core.rate_limit import check_rate_limit
from ..services.tournament_service import join_tournament
import logging

logger = logging.getLogger('tournaments')

router = APIRouter(prefix="/api/v1/tournaments", tags=["tournaments"])


@router.post("/", response_model=TournamentRead)
def create_tournament(data: TournamentCreate, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    t = crud_t.create_tournament(db, creator_id=current_user.id, name=data.name, description=data.description, start_at=data.start_at, end_at=data.end_at)
    return t


@router.get("/", response_model=list[TournamentRead])
def list_tournaments(request: Request, skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    try:
        check_rate_limit(request, limit=50)
        return crud_t.list_tournaments(db, skip=skip, limit=limit)
    except Exception as e:
        logger.exception('Error listing tournaments')
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/join")
def join(tournament_id: int, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    try:
        t = join_tournament(db, current_user.id, tournament_id)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return {"status": "joined", "tournament_id": t.id}


@router.get("/{tournament_id}", response_model=TournamentRead)
def get_tournament(tournament_id: int, db: Session = Depends(get_db)):
    t = crud_t.get_tournament(db, tournament_id)
    if not t:
        raise HTTPException(status_code=404, detail="Tournament not found")
    return t
