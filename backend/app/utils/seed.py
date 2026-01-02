from sqlalchemy.orm import Session
from ..crud import user as crud_user
from ..crud import wallet as crud_w
from ..crud import tournament as crud_t
from ..core.security import hash_password


def seed(db: Session):
    # create 5 users
    emails = [f"user{i}@example.com" for i in range(1, 6)]
    users = []
    for i, e in enumerate(emails, 1):
        u = crud_user.get_user_by_email(db, e)
        if not u:
            u = crud_user.create_user(db, email=e, password="password123", username=f"user{i}")
        users.append(u)

    # create 2 active tournaments with entry fee 30000 and capacity 10
    for tname in ("COD Cup", "Clash Royale Mini"):
        t = crud_t.create_tournament(db, creator_id=users[0].id, name=tname, description="Seeded tournament")
        # add attributes for skeleton
        t.status = "active"
        t.entry_fee = 30000
        t.capacity = 10
        db.add(t)

    # Give each user 100_000 toman
    for u in users:
        w = crud_w.get_wallet(db, u.id)
        if not w:
            crud_w.create_wallet_for_user(db, u.id)
        crud_w.adjust_wallet(db, u.id, 100_000)

    db.commit()
    return True


if __name__ == "__main__":
    from ..db.session import SessionLocal
    db = SessionLocal()
    seed(db)
    print("Seed done")
