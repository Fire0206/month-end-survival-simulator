"""Rule-based alerts and risk reminders."""
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from datetime import date, timedelta
from typing import List
from database import get_db
from models import Transaction, Budget, FixedExpense, EmergencyFund
from schemas import AlertOut
from routers.dashboard import _get_month_range, _fixed_monthly_cost, _emergency_balance

router = APIRouter(prefix="/api/alerts", tags=["alerts"])


@router.get("", response_model=List[AlertOut])
def get_alerts(
    month: str = Query(None),
    db: Session = Depends(get_db),
):
    if not month:
        month = date.today().strftime("%Y-%m")

    alerts: List[AlertOut] = []
    first_day, last_day, today, remaining_days = _get_month_range(month)

    # Budget
    budget = db.query(Budget).filter(Budget.user_id == 1, Budget.month == month).first()
    living_allowance = budget.living_allowance if budget else 0
    monthly_budget = budget.monthly_budget if budget else 0
    target_end = budget.target_end_balance if budget else 0
    emg_target = budget.emergency_target if budget else 0

    # Transactions
    txns = db.query(Transaction).filter(
        Transaction.user_id == 1, Transaction.date.like(f"{month}%")
    ).all()

    total_income = sum(t.amount for t in txns if t.type == "income")
    total_expense = sum(t.amount for t in txns if t.type == "expense")
    total_save = sum(t.amount for t in txns if t.type == "save_to_emergency")
    total_withdraw = sum(t.amount for t in txns if t.type == "withdraw_from_emergency")
    available = living_allowance + total_income + total_withdraw - total_expense - total_save

    fixed_monthly = _fixed_monthly_cost(db)
    emg_balance = _emergency_balance(db)

    # Recent daily avg (7 days)
    seven_ago = (today - timedelta(days=7)).isoformat()
    recent_exp = [t.amount for t in txns if t.type == "expense" and t.date > seven_ago]
    recent_daily = sum(recent_exp) / 7.0 if recent_exp else 0

    # Safe daily
    if remaining_days > 0:
        safe_daily = max(0, (available - fixed_monthly - target_end) / remaining_days)
    else:
        safe_daily = 0

    # Predicted end
    pred_end = available - (recent_daily * remaining_days + fixed_monthly)

    # ── Rule 1: 透支风险 ──
    if pred_end < 0:
        alerts.append(AlertOut(
            level="danger",
            title="透支风险",
            message=f"按当前消费速度，预计月底将透支 ¥{abs(pred_end):.0f}，请尽快控制支出或补充收入。"
        ))

    # ── Rule 2: 预警状态 ──
    elif pred_end < target_end:
        alerts.append(AlertOut(
            level="warning",
            title="余额预警",
            message=f"预计月底余额 ¥{pred_end:.0f}，低于目标 ¥{target_end:.0f}，建议适当缩减开支。"
        ))

    # ── Rule 3: 近期消费偏快 ──
    three_ago = (today - timedelta(days=3)).isoformat()
    recent_3d = [t.amount for t in txns if t.type == "expense" and t.date > three_ago]
    daily_3d = sum(recent_3d) / 3.0 if recent_3d else 0
    if safe_daily > 0 and daily_3d > safe_daily:
        alerts.append(AlertOut(
            level="warning",
            title="近期消费偏快",
            message=f"最近 3 天日均支出 ¥{daily_3d:.0f}，超过安全额度 ¥{safe_daily:.0f}，建议放慢消费节奏。"
        ))

    # ── Rule 4: 单笔大额消费 ──
    large_txns = [t for t in txns if t.type == "expense" and t.amount >= 100]
    if large_txns:
        names = "、".join([f"{t.category} ¥{t.amount:.0f}" for t in large_txns[:3]])
        alerts.append(AlertOut(
            level="info",
            title="大额消费提醒",
            message=f"本月有 {len(large_txns)} 笔 ≥¥100 的支出：{names}{'…' if len(large_txns)>3 else ''}，注意预算。"
        ))

    # ── Rule 5: 类别集中 ──
    if total_expense > 0:
        cat_map = {}
        for t in txns:
            if t.type == "expense":
                cat_map[t.category] = cat_map.get(t.category, 0) + t.amount
        for cat, amt in cat_map.items():
            if amt / total_expense > 0.4:
                alerts.append(AlertOut(
                    level="warning",
                    title="支出结构集中",
                    message=f"「{cat}」类支出占总支出 {amt/total_expense*100:.0f}%，结构过于集中。"
                ))

    # ── Rule 6: 固定成本压力 ──
    if monthly_budget > 0 and fixed_monthly / monthly_budget > 0.4:
        alerts.append(AlertOut(
            level="warning",
            title="固定成本压力",
            message=f"固定费用月均 ¥{fixed_monthly:.0f}，占预算 {fixed_monthly/monthly_budget*100:.0f}%，弹性空间有限。"
        ))

    # ── Rule 7: 应急储备不足 ──
    if emg_target > 0 and emg_balance < emg_target:
        alerts.append(AlertOut(
            level="info",
            title="应急储备不足",
            message=f"应急池余额 ¥{emg_balance:.0f}，目标 ¥{emg_target:.0f}，差额 ¥{emg_target - emg_balance:.0f}。"
        ))

    # ── Rule 8: 结余建议 ──
    if pred_end > target_end and pred_end > 0:
        surplus = pred_end - target_end
        alerts.append(AlertOut(
            level="success",
            title="结余可转存",
            message=f"预计月底结余 ¥{pred_end:.0f}，超出目标 ¥{surplus:.0f}，建议将部分转入应急池。"
        ))

    # If no alerts, add a safe one
    if not alerts:
        alerts.append(AlertOut(
            level="success",
            title="财务状况良好",
            message="当前各项指标正常，继续保持！"
        ))

    return alerts
