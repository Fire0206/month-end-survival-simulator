"""FastAPI application entry point."""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import engine, Base
from models import Transaction, Category, Budget, FixedExpense, EmergencyFund
from routers import transactions, categories, budget, fixed_expenses, dashboard, alerts, summary, seed

# Create all tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="月末生存模拟器 API", version="1.0.0")

# CORS for Vite dev server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(transactions.router)
app.include_router(categories.router)
app.include_router(budget.router)
app.include_router(fixed_expenses.router)
app.include_router(dashboard.router)
app.include_router(alerts.router)
app.include_router(summary.router)
app.include_router(seed.router)


@app.get("/")
def root():
    return {"message": "月末生存模拟器 API is running"}


@app.get("/api/emergency-fund")
def get_emergency_fund():
    from database import SessionLocal
    db = SessionLocal()
    try:
        fund = db.query(EmergencyFund).filter(EmergencyFund.user_id == 1).first()
        return {"balance": fund.balance if fund else 0}
    finally:
        db.close()
