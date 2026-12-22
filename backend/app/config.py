import os
from pathlib import Path
from dotenv import load_dotenv

load_dotenv()

BACKEND_DIR = Path(__file__).resolve().parent.parent
REPO_ROOT = BACKEND_DIR.parent

APP_NAME = os.getenv("APP_NAME", "LastCall - Campus Edition API")
APP_ENV = os.getenv("APP_ENV", "development")

# SQLite database URL:
# - Local dev default: sqlite:///./lastcall.db (inside backend/)
# - Render free tier (ephemeral): sqlite:///./lastcall.db (auto-seeded on startup)
# - Render with persistent disk mounted at /var/data: sqlite:////var/data/lastcall.db
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./lastcall.db").strip()

CO2_KG_PER_KG_FOOD = float(os.getenv("CO2_KG_PER_KG_FOOD", "2.5"))

raw_origins = os.getenv(
    "CORS_ORIGINS",
    "http://localhost:5173,http://127.0.0.1:5173,http://localhost:4173",
)
CORS_ORIGINS = [origin.strip() for origin in raw_origins.split(",") if origin.strip()]

# Automatically include Render's service URL if provided by the platform
render_external_url = os.getenv("RENDER_EXTERNAL_URL", "").strip().rstrip("/")
if render_external_url and render_external_url not in CORS_ORIGINS:
    CORS_ORIGINS.append(render_external_url)

# Built frontend output served from the same origin in single-service deployments
default_dist_dir = REPO_ROOT / "frontend" / "dist"
FRONTEND_DIST_DIR = Path(os.getenv("FRONTEND_DIST_DIR", str(default_dist_dir))).resolve()
