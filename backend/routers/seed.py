"""Seed demo data for course presentation."""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from datetime import date, timedelta
from database import get_db
from models import Transaction, Budget, FixedExpense, EmergencyFund, Category
from routers.categories import init_default_categories

router = APIRouter(prefix="/api/seed-demo", tags=["seed"])


@router.post("")
def seed_demo(db: Session = Depends(get_db)):
    """Clear all data and insert realistic demo data."""
    # Clear tables
    db.query(Transaction).filter(Transaction.user_id == 1).delete()
    db.query(Budget).filter(Budget.user_id == 1).delete()
    db.query(FixedExpense).filter(FixedExpense.user_id == 1).delete()
    db.query(EmergencyFund).filter(EmergencyFund.user_id == 1).delete()
    db.query(Category).filter(Category.user_id == 1).delete()
    db.commit()

    # Re-init categories
    init_default_categories(db)

    today = date.today()
    month = today.strftime("%Y-%m")
    year, mon = today.year, today.month

    # ── Budget ──
    db.add(Budget(
        user_id=1, month=month,
        living_allowance=2500,
        monthly_budget=2200,
        target_end_balance=300,
        emergency_target=1500,
    ))

    # ── Emergency Fund ──
    db.add(EmergencyFund(user_id=1, balance=800))

    # ── Fixed Expenses ──
    fixed = [
        FixedExpense(user_id=1, name="手机话费", amount=50, period="monthly", category="通信", note="中国移动"),
        FixedExpense(user_id=1, name="交通卡充值", amount=100, period="monthly", category="交通", note="公交地铁"),
        FixedExpense(user_id=1, name="百度网盘会员", amount=198, period="yearly", category="学习", note="年度会员"),
        FixedExpense(user_id=1, name="ChatGPT Plus", amount=140, period="monthly", category="学习", note="AI 工具"),
        FixedExpense(user_id=1, name="视频会员", amount=258, period="yearly", category="娱乐", note="年度自动续费"),
    ]
    db.add_all(fixed)

    # ── Transactions ──
    # Build day-by-day realistic spending from day 1 to today
    txns = []

    # Income: living allowance on day 1
    txns.append(Transaction(
        user_id=1, amount=2500, date=f"{month}-01",
        type="income", category="生活费", note="本月生活费到账"
    ))

    # Part-time income mid-month
    if today.day >= 15:
        txns.append(Transaction(
            user_id=1, amount=350, date=f"{month}-15",
            type="income", category="兼职", note="咖啡店兼职工资"
        ))

    # Save to emergency on day 1
    txns.append(Transaction(
        user_id=1, amount=200, date=f"{month}-01",
        type="save_to_emergency", category="应急池", note="月初定存"
    ))

    # Daily spending patterns
    import random
    random.seed(42)  # Reproducible

    meal_amounts = [12, 15, 18, 22, 25, 28, 30, 35, 8, 10, 14, 16, 20]
    snack_notes = ["早餐包子豆浆", "午餐食堂", "晚餐麻辣烫", "奶茶", "水果", "夜宵烧烤", "午餐外卖", "便利店"]

    for d in range(1, min(today.day + 1, 32)):
        ds = f"{month}-{d:02d}"

        # Breakfast + lunch + dinner (2-3 meals)
        meals_today = random.randint(2, 3)
        for _ in range(meals_today):
            txns.append(Transaction(
                user_id=1, amount=random.choice(meal_amounts), date=ds,
                type="expense", category="餐饮", note=random.choice(snack_notes)
            ))

        # Transportation (some days)
        if random.random() < 0.4:
            txns.append(Transaction(
                user_id=1, amount=random.choice([3, 4, 5, 6, 7]), date=ds,
                type="expense", category="交通", note=random.choice(["地铁", "公交", "共享单车"])
            ))

    # Specific one-off expenses
    specific = [
        (3, 89, "学习", "expense", "教材《Python数据分析》"),
        (5, 45, "娱乐", "expense", "和同学看电影"),
        (7, 128, "购物", "expense", "优衣库T恤"),
        (10, 50, "通信", "expense", "话费充值"),
        (12, 35, "学习", "expense", "打印课件和论文"),
        (14, 68, "娱乐", "expense", "KTV聚会AA"),
        (18, 156, "购物", "expense", "蓝牙耳机"),
        (20, 100, "交通", "expense", "交通卡充值"),
    ]
    for day, amt, cat, tp, note in specific:
        if day <= today.day:
            txns.append(Transaction(
                user_id=1, amount=amt, date=f"{month}-{day:02d}",
                type=tp, category=cat, note=note
            ))

    # Housing (once a month)
    if today.day >= 1:
        txns.append(Transaction(
            user_id=1, amount=0, date=f"{month}-01",
            type="expense", category="住宿/宿舍", note="学校宿舍（含在学费中，无月租）"
        ))

    # Family transfer
    if today.day >= 20:
        txns.append(Transaction(
            user_id=1, amount=200, date=f"{month}-20",
            type="income", category="家人转账", note="奶奶的零花钱"
        ))

    db.add_all(txns)
    db.commit()

    return {"ok": True, "message": f"已加载 {month} 示例数据，共 {len(txns)} 条流水"}
