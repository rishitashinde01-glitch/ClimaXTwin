from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
from app.core.config import settings
import logging

logger = logging.getLogger(__name__)

db_url = settings.SUPABASE_DB_URL

# Fallback to local SQLite file for Dev Mode if Supabase credentials are empty or default placeholder
if not db_url or "your-project" in db_url or "your_password" in db_url:
    db_url = "sqlite:///./local_climatetwin.db"

if db_url.startswith("sqlite"):
    engine = create_engine(db_url, connect_args={"check_same_thread": False})
else:
    try:
        if db_url.startswith("postgres://"):
            db_url = db_url.replace("postgres://", "postgresql+psycopg2://", 1)
        elif db_url.startswith("postgresql://"):
            db_url = db_url.replace("postgresql://", "postgresql+psycopg2://", 1)

        engine = create_engine(
            db_url,
            pool_pre_ping=True,
            pool_recycle=3600,
            echo=False
        )
        # Test connection
        connection = engine.connect()
        connection.close()
        logger.info("Successfully connected to production PostgreSQL database.")
    except Exception as e:
        is_prod = settings.ENV.lower() in ("production", "prod")
        if is_prod:
            logger.error(f"PostgreSQL connection failed in production ({type(e).__name__}): {e}")
            raise e
        logger.warning(f"PostgreSQL connection failed ({type(e).__name__}). Falling back to local SQLite database in dev mode.")
        db_url = "sqlite:///./local_climatetwin.db"
        engine = create_engine(db_url, connect_args={"check_same_thread": False})

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()
