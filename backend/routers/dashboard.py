"""Dashboard & core calculation routes."""
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from datetime import datetime, date, timedelta
import calendar
from database import get_db
from models import Transaction, Budget, FixedExpense, EmergencyFund
from schemas import DashboardOut

router = APIRouter(prefix="/api/dashboard", tags=["dashboard"])


def _get_month_range(month_str: str):
    """Return (first_day, last_day, today, remaining_days) for a month."""
    year, mon = map(int, month_str.split("-"))
    first_day = date(year, mon, 1)
    last_day_num = calendar.monthrange(year, mon)[1]
    last_day = date(year, mon, last_day_num)
    today = date.today()
    if today > last_day:
        remaining = 0
    elif today < first_day:
        remaining = last_day_num
    else:
        remaining = (last_day - today).days
    return first_day, last_day, today, remaining


def _fixed_monthly_cost(db: Session) -> float:
    """Total fixed cost per month."""
    expenses = db.query(FixedExpense).filter(FixedExpense.user_id == 1).all()
    total = 0.0
    for fe in expenses:
        if fe.period == "monthly":
            total += fe.amount
        elif fe.period == "yearly":
            total += fe.amount / 12.0
    return round(total, 2)


def _emergency_balance(db: Session) -> float:
    fund = db.query(EmergencyFund).filter(EmergencyFund.user_id == 1).first()
    return fund.balance if fund else 0.0


@router.get("", response_model=DashboardOut)
def get_dashboard(
    month: str = Query(None, description="YYYY-MM, defaults to current month"),
    db: Session = Depends(get_db),
):
    if not month:
        month = date.today().strftime("%Y-%m")

    first_day, last_day, today, remaining_days = _get_month_range(month)

    # Budget
    budget = db.query(Budget).filter(Budget.user_id == 1, Budget.month == month).first()
    living_allowance = budget.living_allowance if budget else 0
    monthly_budget = budget.monthly_budget if budget else 0
    target_end_balance = budget.target_end_balance if budget else 0
    emergency_target = budget.emergency_target if budget else 0

    # Transactions this month
    txns = db.query(Transaction).filter(
        Transaction.user_id == 1,
        Transaction.date.like(f"{month}%")
    ).all()

    total_income = sum(t.amount for t in txns if t.type == "income")
    total_expense = sum(t.amount for t in txns if t.type == "expense")
    total_save = sum(t.amount for t in txns if t.type == "save_to_emergency")
    total_withdraw = sum(t.amount for t in txns if t.type == "withdraw_from_emergency")

    # 当前可用余额
    available_balance = living_allowance + total_income + total_withdraw - total_expense - total_save

    # Fixed costs
    fixed_monthly = _fixed_monthly_cost(db)

    # 最近7天日均支出
    seven_days_ago = (today - timedelta(days=7)).isoformat()
    recent_expenses = [
        t.amount for t in txns
        if t.type == "expense" and t.date > seven_days_ago
    ]
    recent_daily_avg = sum(recent_expenses) / 7.0 if recent_expenses else 0

    # 预计未来支出 = 最近日均 × 剩余天数 + 未发生固定费用(简化为全部固定费用)
    predicted_future = recent_daily_avg * remaining_days + fixed_monthly
    predicted_end_balance = available_balance - predicted_future

    # 安全日均消费额度
    if remaining_days > 0:
        safe_daily = (available_balance - fixed_monthly - target_end_balance) / remaining_days
    else:
        safe_daily = 0
    safe_daily = max(0, safe_daily)

    # 还能撑几天
    if recent_daily_avg > 0:
        survive_days = available_balance / recent_daily_avg
    else:
        survive_days = remaining_days if remaining_days > 0 else 30

    # Emergency
    emergency_balance = _emergency_balance(db)

    # Risk level
    if predicted_end_balance >= target_end_balance:
        risk_level = "safe"
    elif predicted_end_balance >= 0:
        risk_level = "warning"
    else:
        risk_level = "danger"

    # Health score (0-100)
    health_score = _calc_health_score(
        monthly_budget, total_expense, predicted_end_balance, target_end_balance,
        emergency_balance, emergency_target, recent_daily_avg, safe_daily, txns
    )

    return DashboardOut(
        available_balance=round(available_balance, 2),
        total_expense=round(total_expense, 2),
        predicted_end_balance=round(predicted_end_balance, 2),
        remaining_days=remaining_days,
        safe_daily_spend=round(safe_daily, 2),
        survive_days=round(survive_days, 1),
        emergency_balance=round(emergency_balance, 2),
        health_score=health_score,
        risk_level=risk_level,
        total_income=round(total_income, 2),
        living_allowance=living_allowance,
        monthly_budget=monthly_budget,
        target_end_balance=target_end_balance,
        emergency_target=emergency_target,
        fixed_monthly_cost=fixed_monthly,
        recent_daily_avg=round(recent_daily_avg, 2),
        month=month,
    )


def _calc_health_score(
    budget, expense, pred_end, target_end,
    emg_bal, emg_target, daily_avg, safe_daily, txns
) -> int:
    """
    Financial health score 0-100.
    - Budget usage ratio (25 pts): lower is better
    - Predicted end balance (25 pts): above target = full, below 0 = 0
    - Emergency adequacy (20 pts): at or above target = full
    - Spending pace (15 pts): daily avg <= safe daily = full
    - Spending concentration (15 pts): no single category > 40% = full
    """
    score = 0

    # 1. Budget usage (25 pts)
    if budget > 0:
        usage = expense / budget
        if usage <= 0.6:
            score += 25
        elif usage <= 0.8:
            score += 20
        elif usage <= 1.0:
            score += 12
        else:
            score += max(0, int(25 * (1 - (usage - 1))))
    else:
        score += 15  # no budget set

    # 2. Predicted end balance (25 pts)
    if target_end > 0:
        ratio = pred_end / target_end
        if ratio >= 1:
            score += 25
        elif ratio >= 0:
            score += int(25 * ratio)
        else:
            score += 0
    elif pred_end >= 0:
        score += 20
    else:
        score += 0

    # 3. Emergency fund (20 pts)
    if emg_target > 0:
        e_ratio = min(1, emg_bal / emg_target)
        score += int(20 * e_ratio)
    else:
        score += 15

    # 4. Spending pace (15 pts)
    if safe_daily > 0 and daily_avg > 0:
        if daily_avg <= safe_daily:
            score += 15
        else:
            pace = safe_daily / daily_avg
            score += int(15 * pace)
    else:
        score += 10

    # 5. Concentration (15 pts)
    expense_txns = [t for t in txns if t.type == "expense"]
    if expense_txns:
        cat_totals = {}
        total_exp = sum(t.amount for t in expense_txns)
        for t in expense_txns:
            cat_totals[t.category] = cat_totals.get(t.category, 0) + t.amount
        max_ratio = max(v / total_exp for v in cat_totals.values()) if total_exp > 0 else 0
        if max_ratio <= 0.3:
            score += 15
        elif max_ratio <= 0.4:
            score += 10
        else:
            score += 5
    else:
        score += 15

    return min(100, max(0, score))
