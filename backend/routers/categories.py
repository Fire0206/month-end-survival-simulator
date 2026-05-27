"""Category CRUD routes."""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from database import get_db
from models import Category
from schemas import CategoryCreate, CategoryOut

router = APIRouter(prefix="/api/categories", tags=["categories"])

DEFAULT_EXPENSE = ["餐饮", "交通", "学习", "娱乐", "购物", "通信", "住宿/宿舍", "其他"]
DEFAULT_INCOME = ["生活费", "兼职", "奖学金", "家人转账", "其他收入"]


def init_default_categories(db: Session):
    """Insert default categories if not present."""
    existing = db.query(Category).filter(Category.user_id == 1).count()
    if existing > 0:
        return
    for name in DEFAULT_EXPENSE:
        db.add(Category(user_id=1, name=name, type="expense", is_default=1))
    for name in DEFAULT_INCOME:
        db.add(Category(user_id=1, name=name, type="income", is_default=1))
    db.commit()


@router.get("", response_model=List[CategoryOut])
def list_categories(type: str = None, db: Session = Depends(get_db)):
    init_default_categories(db)
    q = db.query(Category).filter(Category.user_id == 1)
    if type:
        q = q.filter(Category.type == type)
    return q.order_by(Category.is_default.desc(), Category.id).all()


@router.post("", response_model=CategoryOut, status_code=201)
def create_category(payload: CategoryCreate, db: Session = Depends(get_db)):
    existing = db.query(Category).filter(
        Category.user_id == 1, Category.name == payload.name, Category.type == payload.type
    ).first()
    if existing:
        raise HTTPException(400, "Category already exists")
    cat = Category(user_id=1, name=payload.name, type=payload.type, is_default=0)
    db.add(cat)
    db.commit()
    db.refresh(cat)
    return cat


@router.delete("/{cat_id}")
def delete_category(cat_id: int, db: Session = Depends(get_db)):
    cat = db.query(Category).filter(Category.id == cat_id, Category.user_id == 1).first()
    if not cat:
        raise HTTPException(404, "Category not found")
    if cat.is_default:
        raise HTTPException(400, "Cannot delete default category")
    db.delete(cat)
    db.commit()
    return {"ok": True}
