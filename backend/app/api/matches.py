from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..schemas.match import MatchCreate, MatchRead
from ..crud import match as crud_m
from ..api.deps import get_current_user
from ..db.session import get_db

router = APIRouter(prefix="/api/v1/tournaments/{tournament_id}/matches", tags=["matches"])


@router.post("/", response_model=MatchRead)
def create_match(tournament_id: int, data: MatchCreate, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    # for skeleton, allow any authenticated user to create matches
    m = crud_m.create_match(db, tournament_id=tournament_id, player1_id=data.player1_id, player2_id=data.player2_id, scheduled_at=data.scheduled_at)
    return m


@router.get("/", response_model=list[MatchRead])
def list_matches(tournament_id: int, db: Session = Depends(get_db)):
    return crud_m.list_matches(db, tournament_id)
