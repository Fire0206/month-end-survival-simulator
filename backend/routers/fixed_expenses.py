"""Fixed expense management routes."""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from database import get_db
from models import FixedExpense
from schemas import FixedExpenseCreate, FixedExpenseOut

router = APIRouter(prefix="/api/fixed-expenses", tags=["fixed-expenses"])


@router.get("", response_model=List[FixedExpenseOut])
def list_fixed_expenses(db: Session = Depends(get_db)):
    return db.query(FixedExpense).filter(FixedExpense.user_id == 1).order_by(FixedExpense.id).all()


@router.post("", response_model=FixedExpenseOut, status_code=201)
def create_fixed_expense(payload: FixedExpenseCreate, db: Session = Depends(get_db)):
    fe = FixedExpense(user_id=1, **payload.model_dump())
    db.add(fe)
    db.commit()
    db.refresh(fe)
    return fe


@router.put("/{fe_id}", response_model=FixedExpenseOut)
def update_fixed_expense(fe_id: int, payload: FixedExpenseCreate, db: Session = Depends(get_db)):
    fe = db.query(FixedExpense).filter(FixedExpense.id == fe_id, FixedExpense.user_id == 1).first()
    if not fe:
        raise HTTPException(404, "Fixed expense not found")
    for k, v in payload.model_dump().items():
        setattr(fe, k, v)
    db.commit()
    db.refresh(fe)
    return fe


@router.delete("/{fe_id}")
def delete_fixed_expense(fe_id: int, db: Session = Depends(get_db)):
    fe = db.query(FixedExpense).filter(FixedExpense.id == fe_id, FixedExpense.user_id == 1).first()
    if not fe:
        raise HTTPException(404, "Fixed expense not found")
    db.delete(fe)
    db.commit()
    return {"ok": True}
