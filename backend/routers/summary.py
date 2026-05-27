"""Monthly summary for charts and statistics."""
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from datetime import date
from collections import defaultdict
from database import get_db
from models import Transaction, Budget, FixedExpense
from schemas import MonthlySummaryOut
from routers.dashboard import _fixed_monthly_cost

router = APIRouter(prefix="/api/monthly-summary", tags=["summary"])


@router.get("", response_model=MonthlySummaryOut)
def get_monthly_summary(
    month: str = Query(None),
    db: Session = Depends(get_db),
):
    if not month:
        month = date.today().strftime("%Y-%m")

    txns = db.query(Transaction).filter(
        Transaction.user_id == 1, Transaction.date.like(f"{month}%")
    ).all()

    total_income = sum(t.amount for t in txns if t.type == "income")
    total_expense = sum(t.amount for t in txns if t.type == "expense")

    # Category breakdown (expense)
    cat_totals = defaultdict(float)
    for t in txns:
        if t.type == "expense":
            cat_totals[t.category] += t.amount
    category_breakdown = [
        {"category": k, "amount": round(v, 2)}
        for k, v in sorted(cat_totals.items(), key=lambda x: -x[1])
    ]

    # Top categories
    top_categories = category_breakdown[:5]

    # Daily expenses
    daily_map = defaultdict(float)
    for t in txns:
        if t.type == "expense":
            daily_map[t.date] = daily_map.get(t.date, 0) + t.amount
    # Fill missing days
    year, mon = map(int, month.split("-"))
    import calendar
    num_days = calendar.monthrange(year, mon)[1]
    daily_expenses = []
    for d in range(1, num_days + 1):
        ds = f"{month}-{d:02d}"
        daily_expenses.append({"date": ds, "amount": round(daily_map.get(ds, 0), 2)})

    # Income vs expense per week or simple summary
    income_vs_expense = [
        {"name": "收入", "value": round(total_income, 2)},
        {"name": "支出", "value": round(total_expense, 2)},
    ]

    # Fixed ratio
    budget = db.query(Budget).filter(Budget.user_id == 1, Budget.month == month).first()
    monthly_budget = budget.monthly_budget if budget else 0
    fixed_cost = _fixed_monthly_cost(db)
    fixed_ratio = round(fixed_cost / monthly_budget * 100, 1) if monthly_budget > 0 else 0

    # Budget usage
    budget_usage = round(total_expense / monthly_budget * 100, 1) if monthly_budget > 0 else 0

    return MonthlySummaryOut(
        month=month,
        total_income=round(total_income, 2),
        total_expense=round(total_expense, 2),
        net=round(total_income - total_expense, 2),
        top_categories=top_categories,
        daily_expenses=daily_expenses,
        category_breakdown=category_breakdown,
        income_vs_expense=income_vs_expense,
        fixed_ratio=fixed_ratio,
        budget_usage=budget_usage,
    )
