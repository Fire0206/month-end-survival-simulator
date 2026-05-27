"""Budget configuration routes."""
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from database import get_db
from models import Budget
from schemas import BudgetCreate, BudgetOut

router = APIRouter(prefix="/api/budget", tags=["budget"])


@router.get("", response_model=BudgetOut)
def get_budget(month: str = Query(..., description="YYYY-MM"), db: Session = Depends(get_db)):
    budget = db.query(Budget).filter(Budget.user_id == 1, Budget.month == month).first()
    if not budget:
        # Return a blank budget for the month
        budget = Budget(id=0, user_id=1, month=month, living_allowance=0, monthly_budget=0,
                        target_end_balance=0, emergency_target=0)
    return budget


@router.post("", response_model=BudgetOut)
def save_budget(payload: BudgetCreate, db: Session = Depends(get_db)):
    budget = db.query(Budget).filter(Budget.user_id == 1, Budget.month == payload.month).first()
    if budget:
        budget.living_allowance = payload.living_allowance
        budget.monthly_budget = payload.monthly_budget
        budget.target_end_balance = payload.target_end_balance
        budget.emergency_target = payload.emergency_target
    else:
        budget = Budget(user_id=1, **payload.model_dump())
        db.add(budget)
    db.commit()
    db.refresh(budget)
    return budget
