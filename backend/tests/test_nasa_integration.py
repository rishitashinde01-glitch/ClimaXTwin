import os
import sys
import pytest
import asyncio
import datetime
import uuid

# Add backend directory to sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.database.database import Base
from app.services.nasa_service import NASAService
from app.services.auth_service import AuthService
from app.integrations.nasa.client import NASAPowerClient


# Use configured local database or SQLite for integration test
TEST_DB_URL = "sqlite:///./test_nasa.db"
engine = create_engine(TEST_DB_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def setup_module(module):
    Base.metadata.create_all(bind=engine)

def teardown_module(module):
    Base.metadata.drop_all(bind=engine)

def test_live_nasa_power_nashik():
    """Test fetching live NASA POWER data for Nashik (19.9975, 73.7898) 20250101 to 20250107."""
    async def _run():
        db = TestingSessionLocal()
        try:
            lat = 19.9975
            lon = 73.7898
            start = "20250101"
            end = "20250107"
            community = "AG"

            # 1. Test live API call via NASAPowerClient
            client = NASAPowerClient()
            raw_res = await client.fetch_daily_power_data(lat, lon, start, end, community)
            assert raw_res["status"] == "success"
            assert set(raw_res["parameters"]) == {"T2M", "T2M_MAX", "T2M_MIN", "RH2M", "PRECTOTCORR", "WS10M"}
            assert len(raw_res["observations"]) == 42  # 7 days * 6 parameters = 42

            # 2. Test Ingestion and Database Upsert
            ingest_res = await NASAService.ingest_nasa_data(db, lat, lon, start, end, community)
            assert ingest_res["status"] == "success"
            assert ingest_res["total_observations_saved"] == 42

            # 3. Test Database Querying
            records = NASAService.get_stored_nasa_observations(db, lat, lon, start, end, community)
            assert len(records) == 42
            # Verify specific observation values
            t2m_records = [r for r in records if r["parameter"] == "T2M"]
            assert len(t2m_records) == 7
            assert t2m_records[0]["unit"] == "C"
            assert isinstance(t2m_records[0]["value"], float)

            # 4. Test Idempotency (Re-ingesting same date range should update without duplicating)
            re_ingest_res = await NASAService.ingest_nasa_data(db, lat, lon, start, end, community)
            assert re_ingest_res["total_observations_saved"] == 42

            records_after = NASAService.get_stored_nasa_observations(db, lat, lon, start, end, community)
            assert len(records_after) == 42  # Count remains exactly 42!

            print("\n[SUCCESS] Live NASA POWER Nashik Integration Test Passed Perfectly!")
            print(f"Ingested 42 observations across parameters: {list(raw_res['parameters'])}")
        finally:
            db.close()

    asyncio.run(_run())


if __name__ == "__main__":
    Base.metadata.create_all(bind=engine)
    asyncio.run(test_live_nasa_power_nashik())
