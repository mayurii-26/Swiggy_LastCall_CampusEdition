from datetime import datetime
from collections import defaultdict
from sqlalchemy.orm import Session, joinedload

from app.models import FoodExpense, Listing, MealPlanEntry, Order, StudentBudget, User
from app.schemas.runway import (
    CategorySpendPoint,
    DailySpendPoint,
    FoodExpenseOut,
    MealPlanOut,
    RescuePlanOut,
    RunwayStatusOut,
    RunwaySummaryOut,
)
from app.services.serializers import serialize_listing

# Sample rescue grocery basket ported from Food Runway
RESCUE_BASKET = [
    {"id": "g1", "name": "Eggs (6 pack)", "price": 54, "unit": "6 pcs", "category": "Dairy & Eggs"},
    {"id": "g2", "name": "Whole Wheat Bread (400g)", "price": 35, "unit": "1 loaf", "category": "Bakery"},
    {"id": "g3", "name": "Milk (500 ml)", "price": 28, "unit": "500 ml", "category": "Dairy & Eggs"},
    {"id": "g4", "name": "Bananas (6 pcs)", "price": 30, "unit": "6 pcs", "category": "Fruits"},
    {"id": "g5", "name": "Instant Noodles (5 pack)", "price": 65, "unit": "5 packs", "category": "Instant Food"},
    {"id": "g6", "name": "Oats (500g)", "price": 75, "unit": "500 g", "category": "Cereals"},
    {"id": "g7", "name": "Greek Yogurt (200g)", "price": 45, "unit": "200 g", "category": "Dairy & Eggs"},
]

DAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]


def ensure_student_budget(db: Session, user_id: int) -> StudentBudget:
    budget = db.query(StudentBudget).filter(StudentBudget.user_id == user_id).first()
    if not budget:
        budget = StudentBudget(
            user_id=user_id,
            monthly_budget=3000.0,
            food_pref="both",
            day_of_month=12,
            days_in_month=30,
            treat_fund=140.0,
        )
        db.add(budget)
        db.commit()
        db.refresh(budget)
    return budget


def record_order_expense(db: Session, order: Order) -> FoodExpense:
    """Idempotently records a PAID/CONFIRMED LastCall order in Food Runway expenses.
    NEVER records unpaid holds; unique order_id guarantees zero duplicate entries.
    """
    existing = db.query(FoodExpense).filter(FoodExpense.order_id == order.id).first()
    if existing:
        return existing

    budget = ensure_student_budget(db, order.user_id)
    listing_title = order.listing.title if order.listing else "LastCall Meal"
    restaurant_name = order.restaurant.name if order.restaurant else "Campus Kitchen"
    expense = FoodExpense(
        user_id=order.user_id,
        order_id=order.id,
        title=f"{order.quantity}× {listing_title}",
        category="LastCall",
        source="lastcall",
        amount=round(order.total_amount, 2),
        day_of_month=budget.day_of_month,
        notes=f"Auto-logged from {restaurant_name} ({order.reservation_id})",
    )
    db.add(expense)
    db.flush()
    return expense


def remove_order_expense(db: Session, order_id: int) -> None:
    """Removes the linked Food Runway expense if a paid LastCall order is cancelled/refunded."""
    db.query(FoodExpense).filter(FoodExpense.order_id == order_id).delete()
    db.flush()


def compute_runway_summary(db: Session, user_id: int) -> RunwaySummaryOut:
    user = db.query(User).filter(User.id == user_id).first()
    budget = ensure_student_budget(db, user_id)

    expenses = (
        db.query(FoodExpense)
        .filter(FoodExpense.user_id == user_id)
        .order_by(FoodExpense.created_at.desc(), FoodExpense.id.desc())
        .all()
    )
    meal_plan = (
        db.query(MealPlanEntry)
        .filter(MealPlanEntry.user_id == user_id)
        .order_by(MealPlanEntry.id.desc())
        .all()
    )

    monthly_budget = float(budget.monthly_budget)
    day_of_month = max(1, min(budget.day_of_month, budget.days_in_month))
    days_in_month = max(28, budget.days_in_month)
    days_left = max(1, days_in_month - day_of_month + 1)

    spent_so_far = round(sum(e.amount for e in expenses), 2)
    spent_today = round(sum(e.amount for e in expenses if e.day_of_month == day_of_month), 2)
    lastcall_spent = round(sum(e.amount for e in expenses if e.source == "lastcall"), 2)
    remaining_budget = round(max(0.0, monthly_budget - spent_so_far), 2)
    daily_allowance = int(remaining_budget // days_left) if days_left > 0 else 0
    today_remaining = max(0, daily_allowance - int(round(spent_today)))
    spent_pct = min(100, round((spent_so_far / monthly_budget) * 100)) if monthly_budget > 0 else 0

    # Runway status (ported directly from Food Runway utils/budget.js)
    planned_by_now = (day_of_month / days_in_month) * monthly_budget
    daily_rate = monthly_budget / days_in_month if days_in_month > 0 else 1
    diff = planned_by_now - spent_so_far
    days_diff = int(round(abs(diff) / daily_rate)) if daily_rate > 0 else 0

    if diff > daily_rate * 0.5:
        status_str = "ahead"
        status_label = f"{days_diff} day{'s' if days_diff != 1 else ''} ahead"
    elif diff < -daily_rate * 0.5:
        status_str = "behind"
        status_label = f"{days_diff} day{'s' if days_diff != 1 else ''} behind"
    else:
        status_str = "on-track"
        status_label = "On track"
        days_diff = 0

    ratio = spent_so_far / planned_by_now if planned_by_now > 0 else 1.0
    meter_percent = max(0, min(100, int(round((1 - (ratio - 1)) * 50))))

    smart_switch_needed = daily_allowance < 100 or status_str == "behind"
    rescue_needed = (remaining_budget / days_left) < 60 if days_left > 0 else False

    # Trailing 7-day expenditure trend from real SQLite FoodExpense records
    base_daily_allowance = round(monthly_budget / days_in_month, 2)
    by_day_num: dict[int, float] = defaultdict(float)
    for e in expenses:
        by_day_num[e.day_of_month] += e.amount

    daily_spend_trend: list[DailySpendPoint] = []
    start_day = max(1, day_of_month - 6)
    for d_num in range(start_day, day_of_month + 1):
        daily_spend_trend.append(
            DailySpendPoint(
                day=f"D{d_num}",
                day_num=d_num,
                spent=round(by_day_num.get(d_num, 0.0), 2),
                allowance=round(base_daily_allowance, 2),
            )
        )

    # Category spending breakdown
    cat_map: dict[str, float] = defaultdict(float)
    for e in expenses:
        cat_map[e.category] += e.amount
    category_spend = sorted(
        [CategorySpendPoint(category=k, amount=round(v, 2)) for k, v in cat_map.items()],
        key=lambda x: x.amount,
        reverse=True,
    )

    # Bidirectional Food Runway → LastCall Marketplace: fetch live active surplus meals
    now = datetime.utcnow()
    active_listings_q = (
        db.query(Listing)
        .options(joinedload(Listing.restaurant))
        .filter(
            Listing.status == "ACTIVE",
            Listing.quantity_remaining > 0,
            Listing.expires_at > now,
        )
    )
    if budget.food_pref == "veg":
        active_listings_q = active_listings_q.filter(Listing.is_veg.is_(True))
    elif budget.food_pref == "nonveg":
        active_listings_q = active_listings_q.filter(Listing.is_veg.is_(False))

    active_listings = [
        l for l in active_listings_q.all() if l.restaurant and l.restaurant.is_active
    ]
    active_listings.sort(key=lambda l: l.discounted_price)

    budget_cap = max(daily_allowance, int(round(today_remaining)) if today_remaining > 0 else daily_allowance)
    budget_friendly_meals: list[dict] = []
    for l in active_listings:
        s = serialize_listing(l)
        diff_from_allowance = round(daily_allowance - l.discounted_price, 2)
        fits_allowance = l.discounted_price <= daily_allowance
        near_allowance = not fits_allowance and l.discounted_price <= daily_allowance * 1.25
        budget_friendly_meals.append(
            {
                **s.model_dump(mode="json"),
                "fits_daily_allowance": fits_allowance,
                "near_daily_allowance": near_allowance,
                "allowance_delta": diff_from_allowance,
                "budget_badge": (
                    "Fits daily allowance"
                    if fits_allowance
                    else "Close to allowance"
                    if near_allowance
                    else "Weekend splurge"
                ),
            }
        )

    # Prioritize fitting meals first, then lowest price
    budget_friendly_meals.sort(
        key=lambda m: (0 if m["fits_daily_allowance"] else 1 if m["near_daily_allowance"] else 2, m["discounted_price"])
    )

    # Month-End Rescue Plan (60% budget groceries / 40% hot LastCall meals)
    grocery_budget = int(remaining_budget * 0.6)
    meal_budget = int(remaining_budget - grocery_budget)
    running = 0
    picked_groceries = []
    for item in RESCUE_BASKET:
        if running + item["price"] <= max(grocery_budget, 200):
            picked_groceries.append(item)
            running += item["price"]

    rescue_meals = [m for m in budget_friendly_meals if m["discounted_price"] <= max(daily_allowance, 100)][:3]

    return RunwaySummaryOut(
        user_id=user_id,
        user_name=user.name if user else "Student",
        monthly_budget=monthly_budget,
        food_pref=budget.food_pref,
        day_of_month=day_of_month,
        days_in_month=days_in_month,
        days_left=days_left,
        spent_so_far=spent_so_far,
        spent_today=spent_today,
        lastcall_spent=lastcall_spent,
        remaining_budget=remaining_budget,
        spent_percent=spent_pct,
        daily_allowance=daily_allowance,
        today_remaining=today_remaining,
        treat_fund=round(float(budget.treat_fund), 2),
        smart_switch_needed=smart_switch_needed,
        runway_status=RunwayStatusOut(
            status=status_str,
            days=days_diff,
            label=status_label,
            meter_percent=meter_percent,
        ),
        daily_spend_trend=daily_spend_trend,
        category_spend=category_spend,
        expenses=[FoodExpenseOut.model_validate(e) for e in expenses],
        meal_plan=[MealPlanOut.model_validate(m) for m in meal_plan],
        budget_friendly_meals=budget_friendly_meals[:8],
        rescue_plan=RescuePlanOut(
            needed=rescue_needed or budget_cap < 80,
            daily_cap=daily_allowance,
            grocery_budget=grocery_budget,
            meal_budget=meal_budget,
            grocery_items=picked_groceries,
            suggested_lastcall_meals=rescue_meals,
        ),
    )
