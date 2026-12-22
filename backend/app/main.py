from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from app.config import APP_NAME, CORS_ORIGINS, FRONTEND_DIST_DIR
from app.database import Base, SessionLocal, engine
from app.models import FoodExpense, Listing, MealPlanEntry, Order, Restaurant, StudentBudget, User  # noqa: F401
from app.routers import analytics, auth, health, integrations, intelligence, listings, orders, restaurants, runway
from app.services.seed import seed_database


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_database(db, force=False)
    finally:
        db.close()
    yield


app = FastAPI(
    title=APP_NAME,
    description="REST API for LastCall – Campus Edition surplus food rescue marketplace and Food Runway.",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router)
app.include_router(auth.router)
app.include_router(restaurants.router)
app.include_router(listings.router)
app.include_router(orders.router)
app.include_router(analytics.router)
app.include_router(intelligence.router)
app.include_router(integrations.router)
app.include_router(runway.router)


# Single-service production mode: serve the built React frontend from the same domain
INDEX_FILE = FRONTEND_DIST_DIR / "index.html"
ASSETS_DIR = FRONTEND_DIST_DIR / "assets"

if INDEX_FILE.is_file():
    if ASSETS_DIR.is_dir():
        app.mount("/assets", StaticFiles(directory=str(ASSETS_DIR)), name="frontend-assets")

    @app.get("/", include_in_schema=False)
    def serve_spa_root():
        return FileResponse(str(INDEX_FILE))

    @app.get("/{full_path:path}", include_in_schema=False)
    def serve_spa_fallback(full_path: str):
        # Never mask unknown API routes with index.html
        if full_path == "api" or full_path.startswith("api/"):
            raise HTTPException(status_code=404, detail="API endpoint not found")

        candidate = (FRONTEND_DIST_DIR / full_path).resolve()
        if candidate.is_file() and candidate.is_relative_to(FRONTEND_DIST_DIR):
            return FileResponse(str(candidate))

        return FileResponse(str(INDEX_FILE))
else:
    @app.get("/")
    def root():
        return {
            "message": "LastCall – Campus Edition API is running.",
            "docs": "/docs",
            "health": "/api/health",
        }
