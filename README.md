# LastCall – Campus Edition

### Good food. Better prices. Less waste.

A unified full-stack campus food prototype built for **Swiggy Food for Thought 2.0**, merging two equal-weight modules into one shared product experience backed by **FastAPI + SQLAlchemy + SQLite**:

1. **LastCall Marketplace** — Discover freshly prepared, time-limited surplus meals near campus at discounted prices, reserve safely with atomic stock control, complete simulated checkout, receive a non-PII QR Pickup Pass, and verify single-handover pickups in the Restaurant Partner dashboard.
2. **Food Runway** — Opens the **original standalone Food Runway experience** (`frontend/src/food-runway/`, preserved verbatim with its original UI, orange `#FF5200` hero, Design System v3 liquid-glass styling scoped inside `.food-runway-root`, onboarding flow, `TopNav`, `FloatingBottomNav`, `DemoControls`, all 8 screens, and `localStorage` state persistence under `runway_app_state_v4`) with a non-intrusive **← Back to LastCall** button and browser back-button support to return without resetting progress.

> **Prototype Transparency:** Both modules are simulated demonstration prototypes backed by seeded sample data in local SQLite (`backend/lastcall.db`). Checkout payments are simulated (no real payment gateway or charge), **LastCall Intelligence** is a deterministic rule-based Python engine (not a trained production AI/ML model), and the **Swiggy Food MCP** adapter runs in graceful fallback mode unless a valid OAuth 2.1 + PKCE token is supplied on the backend. No live Swiggy Food, Instamart, Dineout, or merchant production integrations are claimed.

---

## How Both Modules Connect

- **Shared Student Identity:** A single SQLite `User` profile (`Aarav Sharma`, `Priya Nair`, etc.) powers orders, dietary preferences, monthly budget, meal plans, and expenditure tracking — no separate logins or split sessions.
- **Food Runway → LastCall Marketplace:** Live active surplus meals are ranked against the student's calculated daily allowance and remaining budget. Meals within or close to the allowance appear directly in the **Dashboard** and **Food Runway** (including the 60/40 Rescue Plan) and open straight into the reservation & checkout flow.
- **LastCall Marketplace → Food Runway:** Completing simulated payment (`POST /api/orders/{id}/pay`) automatically records the expenditure in Food Runway **once** (enforced by a unique `order_id` foreign key). Unpaid holds (`PENDING_PAYMENT`) never reduce the budget, collection never double-counts, and cancelling a paid order removes the synced expense and restores the remaining budget and daily allowance.

---

## Unified Brand Palette

| Token | Hex | Role |
| :--- | :--- | :--- |
| **Warm Ivory** | `#F5F1E8` | Application canvas and soft neutral surfaces |
| **Deep Forest Green** | `#173F35` | Primary brand, navigation, Food Runway, positive status |
| **Muted Sage** | `#A8BDA5` | Soft highlights, fits-allowance indicators, borders |
| **Soft Terracotta** | `#C47C5A` | LastCall deals, discount badges, urgency accents |

---

## Core Highlights

- **Unified Student Dashboard (`Dashboard`)**
  - Equal-weight entry cards for **LastCall Marketplace** and **Food Runway**, live monthly budget snapshot, budget-friendly live LastCall meal recommendations, recent reservations, and upcoming meal plan entries.
- **LastCall Marketplace**
  - Live active listings with automatic hiding of paused, sold-out, and expired items.
  - Filters: search, category, restaurant, price range, pickup deadline, veg/non-veg, available now, and sort.
  - Meal detail modal showing ingredients, allergens, prep details, pickup window countdown, and stock-bounded quantity selector.
  - **My Reservations** across all 5 states (*Active*, *Ready for Pickup*, *Collected*, *Cancelled*, *Expired*).
- **Reservation, Simulated Checkout & QR Pickup Pass**
  - Atomic conditional SQL `UPDATE`s prevent overselling and negative inventory.
  - Idempotency key deduplication prevents double reservations from retries.
  - Simulated `UPI`, `Card`, and `Campus Wallet` checkout (plus a declined-payment test toggle) with clear note that completed payments sync once to Food Runway.
  - Offline SVG **QR Pickup Pass** (`qrcode.react`) encoding only a non-PII verification URI (`lastcall://verify?t=<qr_token>`).
- **Food Runway – Smart Meal Planner**
  - Monthly budget & dietary preference settings (`veg` / `nonveg` / `both`), **Simulate Next Day**, Runway Meter hero, 4 live KPI cards, and Smart Switch nudge.
  - 4 interactive tabs: **Meal Planner** (query search + weekly planner persisted in SQLite), **Spending & Insights** (Recharts daily bar chart vs. allowance + manual expense log + locked synced LastCall rows), **Treat Fund**, and **Rescue Plan** (60/40 split powered by live LastCall meals).
- **Restaurant Partner Dashboard**
  - Live KPI overview, full listing CRUD + inline stock controls, **QR / Manual Reservation ID Verification Terminal** with `dry_run` preview and `409 Conflict` duplicate-pickup rejection (IST timestamp), and **LastCall Intelligence** rule-based surplus & pricing assistant with one-click prefill.
- **Admin Operations & Analytics**
  - Live SQLite KPIs with explicit definitions, 7 responsive **Recharts** visualizations, searchable **Restaurants**, **Listings**, and **Reservations** tables, **Swiggy Food MCP Adapter Status** card, and **Reset Demo DB**.

---

## Tech Stack

- **Frontend:** React 18, Vite 6, TypeScript, Tailwind CSS v4, Lucide React, Recharts, `qrcode.react`
- **Backend:** Python 3.10+, FastAPI, Pydantic v2, SQLAlchemy 2.x, Uvicorn, `python-dotenv`
- **Database:** SQLite (`backend/lastcall.db`, auto-initialized and seeded on startup)

*(Note: Food Runway's original Node/Express proxy server was intentionally excluded during the merge so the unified prototype runs cleanly on a single FastAPI + SQLite backend.)*

---

## Project Structure

```text
Swiggy_LastCall/
├── .gitignore
├── README.md
├── SWIGGY_MCP_ASSESSMENT.md          # Swiggy Food MCP inspection & limitations
├── backend/
│   ├── .env.example
│   ├── requirements.txt
│   └── app/
│       ├── main.py                   # FastAPI entrypoint, CORS, lifespan seed
│       ├── config.py                 # Environment configuration
│       ├── database.py               # SQLAlchemy engine, PRAGMA foreign_keys
│       ├── models/                   # User, Restaurant, Listing, Order,
│       │                             # StudentBudget, FoodExpense, MealPlanEntry
│       ├── schemas/                  # Pydantic v2 schemas (incl. runway.py)
│       ├── routers/                  # health, auth, restaurants, listings, orders,
│       │                             # runway, analytics, intelligence, integrations
│       └── services/
│           ├── seed.py               # Seeded restaurants, listings, orders, budgets & plans
│           ├── serializers.py        # ORM → schema mappers
│           ├── runway_service.py     # Budget math, order-expense sync & rescue plan
│           ├── analytics_service.py  # Exact KPI, trend, conversion & inventory metrics
│           ├── intelligence_service.py # Rule-based surplus & pricing engine
│           └── swiggy_mcp_service.py   # Isolated Swiggy Food MCP adapter + fallback
└── frontend/
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── vite.config.ts
    └── src/
        ├── App.tsx                   # Hash-synced routing, health check & role state
        ├── index.css                 # Unified 4-color design tokens
        ├── types/index.ts            # Shared TypeScript interfaces (incl. Runway types)
        ├── lib/                      # api.ts, format.ts, foodImages.ts, navigation.ts, runwayData.ts
        ├── components/               # ui/, layout/AppShell, DealCard, MealDetailModal,
        │                             # DemoCheckoutPanel, QRPickupPassModal, ListingFormModal
        └── pages/
            ├── student/              # StudentHomePage, DiscoverPage, FoodRunwayPage,
            │                         # MyReservationsPage, HowItWorksPage
            ├── partner/              # PartnerWorkspace, Overview, ManageListings,
            │                         # Reservations & Verification, LastCallIntelligence
            └── admin/                # AdminWorkspace, Overview, Restaurants,
                                      # Listings, Reservations, Analytics
```

---

## Local Setup & Startup (Two Terminals)

### 1. Backend (FastAPI + SQLite)

```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

- **API Base URL:** `http://127.0.0.1:8000`
- **Health Endpoint:** `http://127.0.0.1:8000/api/health`
- **Swagger / OpenAPI Docs:** `http://127.0.0.1:8000/docs`
- **MCP Adapter Status:** `http://127.0.0.1:8000/api/integrations/swiggy-mcp/status`

*(If port `8000` throws `[WinError 10013]` on Windows, another process is bound to it — stop that process or pass `--port 8001` and set `VITE_API_BASE_URL=http://127.0.0.1:8001` in `frontend/.env`.)*

### 2. Frontend (React + Vite)

Open a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

- **App URL:** `http://localhost:5173`

### Production Build Check

```powershell
cd frontend
npm run build
```

---

## Roles & Accounts (Instant Role Switching)

| Role | Account | Outlet / Unit | Seeded Runway Budget |
| :--- | :--- | :--- | :--- |
| **Student** | Aarav Sharma | Hostel 4 • B.Tech CSE | ₹3,000 / month (`both`) |
| **Student** | Priya Nair | Hostel 7 • M.Des | ₹4,200 / month (`veg`) |
| **Restaurant Partner** | Rohan Verma | The Midnight Wok *(all 6 kitchens selectable)* | — |
| **Restaurant Partner** | Meera Krishnan | Oven & Crumb Campus Bakery | — |
| **Admin** | Ananya Iyer | Campus Sustainability & Ops Lead | — |

---

## REST API Summary

| Group | Endpoints |
| :--- | :--- |
| **Health** | `GET /api/health` |
| **Auth** | `GET /api/auth/demo-users`, `POST /api/auth/demo-login` |
| **Restaurants** | `GET /api/restaurants`, `GET /api/restaurants/{id}`, `POST /api/restaurants`, `PATCH /api/restaurants/{id}` |
| **Listings** | `GET /api/listings`, `GET /api/listings/{id}`, `POST /api/listings`, `PATCH /api/listings/{id}`, `DELETE /api/listings/{id}` |
| **Orders & QR Verification** | `GET /api/orders`, `GET /api/orders/{id}`, `POST /api/orders`, `POST /api/orders/{id}/pay`, `POST /api/orders/verify`, `POST /api/orders/{id}/collect`, `POST /api/orders/{id}/cancel` |
| **Food Runway** | `GET /api/runway/{user_id}`, `PATCH /api/runway/{user_id}/budget`, `POST /api/runway/{user_id}/next-day`, `POST /api/runway/{user_id}/treat-fund/use`, `POST /api/runway/{user_id}/expenses`, `DELETE /api/runway/{user_id}/expenses/{expense_id}`, `POST /api/runway/{user_id}/meal-plan`, `DELETE /api/runway/{user_id}/meal-plan/{entry_id}` |
| **Analytics & Admin** | `GET /api/analytics/admin`, `GET /api/analytics/partner/{restaurant_id}`, `GET /api/analytics/student/{user_id}`, `POST /api/admin/reset-demo` |
| **LastCall Intelligence** | `GET /api/intelligence/partner/{restaurant_id}`, `POST /api/intelligence/recommend` |
| **Swiggy MCP Adapter** | `GET /api/integrations/swiggy-mcp/status`, `GET /api/integrations/swiggy-mcp/restaurants`, `GET /api/integrations/swiggy-mcp/restaurants/{restaurant_id}/menu` |

---

## End-to-End Walkthrough (~3 Minutes)

1. **Unified Student Dashboard:** View equal-weight **LastCall Marketplace** & **Food Runway** cards, remaining budget, daily allowance, and budget-friendly live deals.
2. **Food Runway:** Inspect/edit the monthly budget (`₹3,000`), verify daily allowance calculation, explore the **Meal Planner**, **Spending & Insights** chart, **Treat Fund**, and **Rescue Plan**.
3. **LastCall Marketplace → Checkout → QR Pass:** Click a budget-friendly meal (from Food Runway or Marketplace) → **Reserve Meal** → complete simulated **Checkout** → verify the non-PII **QR Pickup Pass**.
4. **Partner Verification:** Switch to **Restaurant Partner** → **Reservations** → verify the QR pass / Reservation ID → confirm handover → retry to verify `409 Conflict` duplicate rejection.
5. **Cross-Module Sync Check:** Switch back to **Student** → **Food Runway** → verify the purchase appears **once** with the synced `LastCall` badge and recalculated remaining budget & daily allowance.
6. **Admin Analytics:** Switch to **Admin** → verify updated revenue recovery, student savings, and surplus diversion charts. *(Use **Reset Demo DB** in Analytics anytime to restore clean sample data.)*

---

## Known Limitations & Swiggy MCP Status

- **Swiggy Food MCP (`POST https://mcp.swiggy.com/food`):** Requires an OAuth 2.1 + PKCE user Bearer token and covers consumer discovery/menu/cart/order operations rather than merchant surplus inventory, custom student discounts, or QR pickup verification. Full details live in [SWIGGY_MCP_ASSESSMENT.md](SWIGGY_MCP_ASSESSMENT.md).
- **QR Scanning:** Verification uses QR token paste / Quick Verify and manual Reservation ID fallback rather than live webcam decoding.
- **Simulated Payments:** No external payment gateway is connected; checkout transactions are simulated locally in SQLite.
- **Food Runway Meal Planner Reference Dishes:** Planner search suggestions use curated campus reference items paired with live LastCall SQLite listings for actual reservations.
