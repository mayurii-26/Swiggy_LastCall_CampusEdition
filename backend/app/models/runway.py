from datetime import datetime
from sqlalchemy import Boolean, Column, DateTime, Float, ForeignKey, Integer, String
from sqlalchemy.orm import relationship

from app.database import Base


class StudentBudget(Base):
    __tablename__ = "student_budgets"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), unique=True, index=True, nullable=False)
    monthly_budget = Column(Float, default=3000.0, nullable=False)
    food_pref = Column(String(20), default="both", nullable=False)  # veg | nonveg | both
    day_of_month = Column(Integer, default=12, nullable=False)  # 1..30 current budget day
    days_in_month = Column(Integer, default=30, nullable=False)
    treat_fund = Column(Float, default=0.0, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    user = relationship("User", backref="budget_profile")


class FoodExpense(Base):
    __tablename__ = "food_expenses"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False)
    # UNIQUE FK ensures a completed LastCall order can NEVER record an expenditure twice
    order_id = Column(Integer, ForeignKey("orders.id", ondelete="SET NULL"), unique=True, nullable=True, index=True)
    title = Column(String(180), nullable=False)
    category = Column(String(60), default="Meal", nullable=False)  # LastCall | Meal | Grocery | Snack | Treat
    source = Column(String(30), default="manual", nullable=False)  # lastcall | manual | treat | rescue
    amount = Column(Float, nullable=False)
    day_of_month = Column(Integer, default=12, nullable=False)
    notes = Column(String(240), default="", nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    user = relationship("User", backref="food_expenses")


class MealPlanEntry(Base):
    __tablename__ = "meal_plan_entries"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False)
    day_label = Column(String(20), default="Mon", nullable=False)  # Mon..Sun
    slot = Column(String(20), default="Dinner", nullable=False)  # Breakfast | Lunch | Snack | Dinner
    meal_name = Column(String(180), nullable=False)
    restaurant_name = Column(String(140), default="", nullable=False)
    estimated_cost = Column(Float, default=0.0, nullable=False)
    is_veg = Column(Boolean, default=True, nullable=False)
    listing_id = Column(Integer, ForeignKey("listings.id", ondelete="SET NULL"), nullable=True)
    source = Column(String(30), default="planner", nullable=False)  # lastcall | planner | manual
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    user = relationship("User", backref="meal_plan_entries")
