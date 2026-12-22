from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import FoodExpense, MealPlanEntry, User
from app.schemas.runway import (
    BudgetUpdate,
    FoodExpenseCreate,
    FoodExpenseOut,
    MealPlanCreate,
    MealPlanOut,
    RunwaySummaryOut,
    TreatFundUseRequest,
)
from app.services.runway_service import compute_runway_summary, ensure_student_budget

router = APIRouter(prefix="/api/runway", tags=["Food Runway"])


def _verify_user(db: Session, user_id: int) -> User:
    u = db.query(User).filter(User.id == user_id).first()
    if not u:
        raise HTTPException(status_code=404, detail="Student account not found")
    return u


@router.get("/{user_id}", response_model=RunwaySummaryOut)
def get_runway_summary(user_id: int, db: Session = Depends(get_db)):
    _verify_user(db, user_id)
    return compute_runway_summary(db, user_id)


@router.patch("/{user_id}/budget", response_model=RunwaySummaryOut)
def update_budget(user_id: int, payload: BudgetUpdate, db: Session = Depends(get_db)):
    _verify_user(db, user_id)
    budget = ensure_student_budget(db, user_id)
    data = payload.model_dump(exclude_unset=True)
    for k, v in data.items():
        setattr(budget, k, v)
    if budget.day_of_month > budget.days_in_month:
        budget.day_of_month = budget.days_in_month
    db.commit()
    return compute_runway_summary(db, user_id)


@router.post("/{user_id}/next-day", response_model=RunwaySummaryOut)
def advance_day(user_id: int, db: Session = Depends(get_db)):
    """Simulates moving to the next day: adds unspent daily allowance to Treat Fund."""
    _verify_user(db, user_id)
    summary = compute_runway_summary(db, user_id)
    budget = ensure_student_budget(db, user_id)
    increment = max(0.0, float(summary.today_remaining))
    budget.treat_fund = round(float(budget.treat_fund) + increment, 2)
    budget.day_of_month = min(budget.days_in_month, budget.day_of_month + 1)
    db.commit()
    return compute_runway_summary(db, user_id)


@router.post("/{user_id}/treat-fund/use", response_model=RunwaySummaryOut)
def use_treat_fund(user_id: int, payload: TreatFundUseRequest, db: Session = Depends(get_db)):
    _verify_user(db, user_id)
    budget = ensure_student_budget(db, user_id)
    if payload.amount > budget.treat_fund:
        raise HTTPException(
            status_code=400,
            detail=f"Only ₹{int(budget.treat_fund)} available in your Treat Fund.",
        )
    budget.treat_fund = round(float(budget.treat_fund) - payload.amount, 2)
    db.add(
        FoodExpense(
            user_id=user_id,
            title=payload.note.strip() or "Treat Fund splurge",
            category="Treat",
            source="treat",
            amount=round(payload.amount, 2),
            day_of_month=budget.day_of_month,
            notes="Redeemed from saved Treat Fund",
        )
    )
    db.commit()
    return compute_runway_summary(db, user_id)


@router.post("/{user_id}/expenses", response_model=FoodExpenseOut, status_code=201)
def add_expense(user_id: int, payload: FoodExpenseCreate, db: Session = Depends(get_db)):
    _verify_user(db, user_id)
    budget = ensure_student_budget(db, user_id)
    expense = FoodExpense(
        user_id=user_id,
        title=payload.title.strip(),
        category=payload.category,
        source=payload.source or "manual",
        amount=round(payload.amount, 2),
        day_of_month=payload.day_of_month or budget.day_of_month,
        notes=payload.notes.strip(),
    )
    db.add(expense)
    db.commit()
    db.refresh(expense)
    return FoodExpenseOut.model_validate(expense)


@router.delete("/{user_id}/expenses/{expense_id}")
def delete_expense(user_id: int, expense_id: int, db: Session = Depends(get_db)):
    expense = (
        db.query(FoodExpense)
        .filter(FoodExpense.id == expense_id, FoodExpense.user_id == user_id)
        .first()
    )
    if not expense:
        raise HTTPException(status_code=404, detail="Expense entry not found")
    if expense.source == "lastcall" and expense.order_id is not None:
        raise HTTPException(
            status_code=400,
            detail="LastCall purchase expenses are synced with orders. Cancel the reservation instead.",
        )
    db.delete(expense)
    db.commit()
    return {"status": "deleted"}


@router.post("/{user_id}/meal-plan", response_model=MealPlanOut, status_code=201)
def add_meal_plan(user_id: int, payload: MealPlanCreate, db: Session = Depends(get_db)):
    _verify_user(db, user_id)
    entry = MealPlanEntry(
        user_id=user_id,
        day_label=payload.day_label,
        slot=payload.slot,
        meal_name=payload.meal_name.strip(),
        restaurant_name=payload.restaurant_name.strip(),
        estimated_cost=round(payload.estimated_cost, 2),
        is_veg=payload.is_veg,
        listing_id=payload.listing_id,
        source=payload.source or "planner",
    )
    db.add(entry)
    db.commit()
    db.refresh(entry)
    return MealPlanOut.model_validate(entry)


@router.delete("/{user_id}/meal-plan/{entry_id}")
def delete_meal_plan(user_id: int, entry_id: int, db: Session = Depends(get_db)):
    entry = (
        db.query(MealPlanEntry)
        .filter(MealPlanEntry.id == entry_id, MealPlanEntry.user_id == user_id)
        .first()
    )
    if not entry:
        raise HTTPException(status_code=404, detail="Meal plan entry not found")
    db.delete(entry)
    db.commit()
    return {"status": "deleted"}
