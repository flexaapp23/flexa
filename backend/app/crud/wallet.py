from sqlalchemy.orm import Session
from ..models.wallet import Wallet
from ..models.transaction import Transaction
from ..utils.logger import audit_log


def get_wallet(db: Session, user_id: int):
    return db.query(Wallet).filter(Wallet.user_id == user_id).first()


def create_wallet_for_user(db: Session, user_id: int):
    w = Wallet(user_id=user_id, balance=0)
    db.add(w)
    db.commit()
    db.refresh(w)
    return w


def adjust_wallet(db: Session, user_id: int, amount: int):
    # amount must be integer (toman)
    if not isinstance(amount, int):
        raise ValueError("amount_must_be_int")
    w = get_wallet(db, user_id)
    if not w:
        w = create_wallet_for_user(db, user_id)
    w.balance += amount
    tx = Transaction(user_id=user_id, amount=amount, type=("credit" if amount >= 0 else "debit"), note="manual_adjust")
    db.add(tx)
    db.add(w)
    db.commit()
    db.refresh(w)
    audit_log("wallet.adjust", user_id=user_id, amount=amount)
    return w
