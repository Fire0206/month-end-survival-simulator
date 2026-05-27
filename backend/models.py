"""SQLAlchemy ORM models for the application."""
from sqlalchemy import Column, Integer, String, Float, Date, Text, DateTime
from sqlalchemy.sql import func
from database import Base


class Transaction(Base):
    """收支记录表"""
    __tablename__ = "transactions"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, default=1, nullable=False)
    amount = Column(Float, nullable=False)
    date = Column(String, nullable=False)  # YYYY-MM-DD
    type = Column(String, nullable=False)  # income / expense / save_to_emergency / withdraw_from_emergency
    category = Column(String, nullable=False)
    note = Column(Text, default="")
    created_at = Column(DateTime, server_default=func.now())


class Category(Base):
    """自定义类别表"""
    __tablename__ = "categories"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, default=1, nullable=False)
    name = Column(String, nullable=False)
    type = Column(String, nullable=False)  # income / expense
    is_default = Column(Integer, default=0)  # 1=default, 0=custom


class Budget(Base):
    """月度预算表"""
    __tablename__ = "budgets"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, default=1, nullable=False)
    month = Column(String, nullable=False)  # YYYY-MM
    living_allowance = Column(Float, default=0)  # 本月生活费
    monthly_budget = Column(Float, default=0)  # 本月预算
    target_end_balance = Column(Float, default=0)  # 目标月底余额
    emergency_target = Column(Float, default=0)  # 应急池目标金额


class FixedExpense(Base):
    """固定费用表"""
    __tablename__ = "fixed_expenses"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, default=1, nullable=False)
    name = Column(String, nullable=False)
    amount = Column(Float, nullable=False)
    period = Column(String, nullable=False)  # monthly / yearly
    category = Column(String, default="其他")
    note = Column(Text, default="")


class EmergencyFund(Base):
    """应急存款池表"""
    __tablename__ = "emergency_fund"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, default=1, nullable=False)
    balance = Column(Float, default=0)
