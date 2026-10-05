from typing import Generator
from app.database.database import SessionLocal

def get_db() -> Generator:
    """Dependency for acquiring database session per request."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
