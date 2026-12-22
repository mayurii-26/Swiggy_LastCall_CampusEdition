from datetime import datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict, Field


class BudgetUpdate(BaseModel):
    monthly_budget: Optional[float] = Field(None, ge=300, le=50000)
    food_pref: Optional[str] = Field(None, pattern="^(veg|nonveg|both)$")
    day_of_month: Optional[int] = Field(None, ge=1, le=31)
    days_in_month: Optional[int] = Field(None, ge=28, le=31)


class FoodExpenseCreate(BaseModel):
    title: str = Field(..., min_length=2, max_length=180)
    category: str = Field("Meal", max_length=60)
    source: str = Field("manual", max_length=30)
    amount: float = Field(..., gt=0, le=50000)
    day_of_month: Optional[int] = Field(None, ge=1, le=31)
    notes: str = Field("", max_length=240)


class FoodExpenseOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    order_id: Optional[int] = None
    title: str
    category: str
    source: str
    amount: float
    day_of_month: int
    notes: str
    created_at: datetime


class MealPlanCreate(BaseModel):
    day_label: str = Field("Mon", max_length=20)
    slot: str = Field("Dinner", max_length=20)
    meal_name: str = Field(..., min_length=2, max_length=180)
    restaurant_name: str = Field("", max_length=140)
    estimated_cost: float = Field(..., ge=0, le=10000)
    is_veg: bool = True
    listing_id: Optional[int] = None
    source: str = Field("planner", max_length=30)


class MealPlanOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    day_label: str
    slot: str
    meal_name: str
    restaurant_name: str
    estimated_cost: float
    is_veg: bool
    listing_id: Optional[int] = None
    source: str
    created_at: datetime


class DailySpendPoint(BaseModel):
    day: str
    day_num: int
    spent: float
    allowance: float


class RunwayStatusOut(BaseModel):
    status: str  # ahead | on-track | behind
    days: int
    label: str
    meter_percent: int


class CategorySpendPoint(BaseModel):
    category: str
    amount: float


class RescuePlanOut(BaseModel):
    needed: bool
    daily_cap: float
    grocery_budget: float
    meal_budget: float
    grocery_items: list[dict]
    suggested_lastcall_meals: list[dict]


class RunwaySummaryOut(BaseModel):
    user_id: int
    user_name: str
    monthly_budget: float
    food_pref: str
    day_of_month: int
    days_in_month: int
    days_left: int
    spent_so_far: float
    spent_today: float
    lastcall_spent: float
    remaining_budget: float
    spent_percent: int
    daily_allowance: float
    today_remaining: float
    treat_fund: float
    smart_switch_needed: bool
    runway_status: RunwayStatusOut
    daily_spend_trend: list[DailySpendPoint]
    category_spend: list[CategorySpendPoint]
    expenses: list[FoodExpenseOut]
    meal_plan: list[MealPlanOut]
    budget_friendly_meals: list[dict]
    rescue_plan: RescuePlanOut


class TreatFundUseRequest(BaseModel):
    amount: float = Field(..., gt=0)
    note: str = Field("Weekend treat", max_length=180)
