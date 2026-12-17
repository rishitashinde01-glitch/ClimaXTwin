import logging
from app.database.database import engine, Base, is_prod, is_configured, db_status
import app.database.base  # Loads all models

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def init_db():
    """Initialize database tables with connectivity verification."""
    if is_prod and not is_configured:
        logger.warning(
            "Production database tables not initialized: DATABASE_URL is not configured or contains placeholder credentials. "
            "Configure a valid PostgreSQL connection string in the backend environment."
        )
        db_status["connected"] = False
        return

    logger.info("Initializing database tables...")
    try:
        # Verify connection
        with engine.connect() as conn:
            pass
        Base.metadata.create_all(bind=engine)
        logger.info("Database tables initialized successfully.")
        db_status["connected"] = True
    except Exception as e:
        logger.error(f"Database initialization error ({type(e).__name__}): {e}")
        db_status["connected"] = False
        db_status["error"] = str(e)
        if is_prod and is_configured:
            # Surface production database failures to the process supervisor.
            raise e

if __name__ == "__main__":
    init_db()

