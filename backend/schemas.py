"""Pydantic schemas for request/response validation."""
from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import date


# ─── Transaction ───
class TransactionCreate(BaseModel):
    amount: float = Field(..., gt=0)
    date: str  # YYYY-MM-DD
    type: str  # income / expense / save_to_emergency / withdraw_from_emergency
    category: str
    note: Optional[str] = ""

class TransactionUpdate(BaseModel):
    amount: Optional[float] = None
    date: Optional[str] = None
    type: Optional[str] = None
    category: Optional[str] = None
    note: Optional[str] = None

class TransactionOut(BaseModel):
    id: int
    amount: float
    date: str
    type: str
    category: str
    note: str
    class Config:
        from_attributes = True


# ─── Category ───
class CategoryCreate(BaseModel):
    name: str
    type: str  # income / expense

class CategoryOut(BaseModel):
    id: int
    name: str
    type: str
    is_default: int
    class Config:
        from_attributes = True


# ─── Budget ───
class BudgetCreate(BaseModel):
    month: str  # YYYY-MM
    living_allowance: float = 0
    monthly_budget: float = 0
    target_end_balance: float = 0
    emergency_target: float = 0

class BudgetOut(BaseModel):
    id: int
    month: str
    living_allowance: float
    monthly_budget: float
    target_end_balance: float
    emergency_target: float
    class Config:
        from_attributes = True


# ─── Fixed Expense ───
class FixedExpenseCreate(BaseModel):
    name: str
    amount: float = Field(..., gt=0)
    period: str  # monthly / yearly
    category: str = "其他"
    note: Optional[str] = ""

class FixedExpenseOut(BaseModel):
    id: int
    name: str
    amount: float
    period: str
    category: str
    note: str
    class Config:
        from_attributes = True


# ─── Emergency Fund ───
class EmergencyFundOut(BaseModel):
    balance: float


# ─── Dashboard ───
class DashboardOut(BaseModel):
    available_balance: float  # 本月可用余额
    total_expense: float  # 已支出金额
    predicted_end_balance: float  # 预计月底余额
    remaining_days: int  # 剩余天数
    safe_daily_spend: float  # 安全日均消费额度
    survive_days: float  # 按当前速度还能撑几天
    emergency_balance: float  # 应急存款池余额
    health_score: int  # 财务健康分 0-100
    risk_level: str  # safe / warning / danger
    total_income: float
    living_allowance: float
    monthly_budget: float
    target_end_balance: float
    emergency_target: float
    fixed_monthly_cost: float
    recent_daily_avg: float  # 最近7天日均
    month: str


# ─── Alert ───
class AlertOut(BaseModel):
    level: str  # info / warning / danger / success
    title: str
    message: str


# ─── Monthly Summary ───
class MonthlySummaryOut(BaseModel):
    month: str
    total_income: float
    total_expense: float
    net: float
    top_categories: List[dict]
    daily_expenses: List[dict]
    category_breakdown: List[dict]
    income_vs_expense: List[dict]
    fixed_ratio: float
    budget_usage: float
