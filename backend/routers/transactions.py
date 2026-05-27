"""Transaction CRUD routes."""
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import Optional, List
from database import get_db
from models import Transaction
from schemas import TransactionCreate, TransactionUpdate, TransactionOut

router = APIRouter(prefix="/api/transactions", tags=["transactions"])


@router.get("", response_model=List[TransactionOut])
def list_transactions(
    month: Optional[str] = Query(None, description="Filter by month YYYY-MM"),
    type: Optional[str] = Query(None),
    db: Session = Depends(get_db),
):
    q = db.query(Transaction).filter(Transaction.user_id == 1)
    if month:
        q = q.filter(Transaction.date.like(f"{month}%"))
    if type:
        q = q.filter(Transaction.type == type)
    return q.order_by(Transaction.date.desc(), Transaction.id.desc()).all()


@router.post("", response_model=TransactionOut, status_code=201)
def create_transaction(payload: TransactionCreate, db: Session = Depends(get_db)):
    valid_types = ["income", "expense", "save_to_emergency", "withdraw_from_emergency"]
    if payload.type not in valid_types:
        raise HTTPException(400, f"type must be one of {valid_types}")

    # Update emergency fund balance
    if payload.type == "save_to_emergency":
        _update_emergency(db, payload.amount)
    elif payload.type == "withdraw_from_emergency":
        _update_emergency(db, -payload.amount)

    txn = Transaction(user_id=1, **payload.model_dump())
    db.add(txn)
    db.commit()
    db.refresh(txn)
    return txn


@router.put("/{txn_id}", response_model=TransactionOut)
def update_transaction(txn_id: int, payload: TransactionUpdate, db: Session = Depends(get_db)):
    txn = db.query(Transaction).filter(Transaction.id == txn_id, Transaction.user_id == 1).first()
    if not txn:
        raise HTTPException(404, "Transaction not found")
    update_data = payload.model_dump(exclude_unset=True)
    for k, v in update_data.items():
        setattr(txn, k, v)
    db.commit()
    db.refresh(txn)
    return txn


@router.delete("/{txn_id}")
def delete_transaction(txn_id: int, db: Session = Depends(get_db)):
    txn = db.query(Transaction).filter(Transaction.id == txn_id, Transaction.user_id == 1).first()
    if not txn:
        raise HTTPException(404, "Transaction not found")

    # Reverse emergency fund impact
    if txn.type == "save_to_emergency":
        _update_emergency(db, -txn.amount)
    elif txn.type == "withdraw_from_emergency":
        _update_emergency(db, txn.amount)

    db.delete(txn)
    db.commit()
    return {"ok": True}


def _update_emergency(db: Session, delta: float):
    from models import EmergencyFund
    fund = db.query(EmergencyFund).filter(EmergencyFund.user_id == 1).first()
    if not fund:
        fund = EmergencyFund(user_id=1, balance=0)
        db.add(fund)
        db.flush()
    fund.balance = max(0, fund.balance + delta)
