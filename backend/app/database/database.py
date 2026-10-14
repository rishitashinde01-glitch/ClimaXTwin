import os
import logging
from pathlib import Path
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
from app.core.config import settings

logger = logging.getLogger(__name__)

# Canonical SQLite fallback path anchored to backend directory
backend_dir = Path(__file__).resolve().parent.parent.parent
default_sqlite_path = (backend_dir / "local_climatetwin.db").resolve().as_posix()
default_sqlite_url = f"sqlite:///{default_sqlite_path}"

raw_db_url = settings.SUPABASE_DB_URL or ""
is_prod = settings.ENV.lower() in ("production", "prod")

# Detect placeholder or unconfigured database URLs
PLACEHOLDER_MARKERS = ["your-project", "your_password", "placeholder", "example", "your-supabase-project"]
is_placeholder = any(p in raw_db_url.lower() for p in PLACEHOLDER_MARKERS)
is_configured = bool(raw_db_url.strip()) and not is_placeholder

db_status = {
    "configured": is_configured,
    "engine": "unconfigured",
    "is_production": is_prod,
    "connected": False,
    "message": ""
}

if not is_configured:
    if is_prod:
        # In production, do NOT silently pretend SQLite is the production database.
        logger.warning(
            "CRITICAL: Production DATABASE_URL is not configured or contains placeholder credentials. "
            "Please set a valid PostgreSQL / Supabase connection string in your Render environment variables. "
            "Database persistence will run in unconfigured fallback mode."
        )
        db_status["engine"] = "unconfigured_ephemeral"
        db_status["message"] = "Production DATABASE_URL is not configured or contains placeholder credentials."
        # Use an isolated SQLite file for ephemeral fallback to prevent crashing the server
        db_url = default_sqlite_url
        engine = create_engine(db_url, connect_args={"check_same_thread": False})
    else:
        # Development mode: use persistent local SQLite file
        logger.info("Using local SQLite development database: %s", default_sqlite_path)
        db_status["engine"] = "sqlite_dev"
        db_status["message"] = f"Development SQLite database: {default_sqlite_path}"
        db_url = default_sqlite_url
        engine = create_engine(db_url, connect_args={"check_same_thread": False})
else:
    # A genuine database URL is configured
    db_url = raw_db_url.strip()
    if db_url.startswith("postgres://"):
        db_url = db_url.replace("postgres://", "postgresql+psycopg2://", 1)
    elif db_url.startswith("postgresql://"):
        db_url = db_url.replace("postgresql://", "postgresql+psycopg2://", 1)

    connect_args = {}
    if not db_url.startswith("sqlite"):
        # Fast 5-second connection timeout prevents long startup hangs on unreachable databases
        connect_args["connect_timeout"] = 5
        # Enforce SSL requirement for remote cloud databases (e.g. Supabase, Render Postgres)
        if "localhost" not in db_url and "127.0.0.1" not in db_url and "sslmode" not in db_url:
            connect_args["sslmode"] = "require"

        engine = create_engine(
            db_url,
            connect_args=connect_args,
            pool_pre_ping=True,
            pool_recycle=300,
            echo=False
        )
        db_status["engine"] = "postgresql"
        db_status["message"] = "Configured production PostgreSQL database"
    else:
        connect_args["check_same_thread"] = False
        engine = create_engine(db_url, connect_args=connect_args)
        db_status["engine"] = "sqlite"
        db_status["message"] = "Configured SQLite database"

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

