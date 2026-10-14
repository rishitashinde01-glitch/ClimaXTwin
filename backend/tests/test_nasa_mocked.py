import os
import sys
import pytest
import asyncio
from unittest.mock import AsyncMock, patch

# Add backend directory to sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.main import app
from app.database.database import Base
from app.database.session import get_db
from app.integrations.nasa.client import NASAPowerClient
from app.services.nasa_service import NASAService


# Setup isolated test database (SQLite in-memory)
TEST_SQLALCHEMY_DATABASE_URL = "sqlite:///:memory:"
engine = create_engine(TEST_SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def override_get_db():
    try:
        db = TestingSessionLocal()
        yield db
    finally:
        db.close()

client = TestClient(app)

@pytest.fixture(autouse=True)
def setup_db():
    app.dependency_overrides[get_db] = override_get_db
    Base.metadata.create_all(bind=engine)
    yield
    Base.metadata.drop_all(bind=engine)
    app.dependency_overrides.pop(get_db, None)

def test_clean_sentinel():
    assert NASAPowerClient._clean_sentinel(-999.0) is None
    assert NASAPowerClient._clean_sentinel(-999) is None
    assert NASAPowerClient._clean_sentinel("-999.00") is None
    assert NASAPowerClient._clean_sentinel(21.5) == 21.5
    assert NASAPowerClient._clean_sentinel(0.0) == 0.0

def test_input_validation():
    nasa_client = NASAPowerClient()
    with pytest.raises(ValueError, match="Latitude must be between"):
        nasa_client.validate_inputs(95.0, 73.0, "20250101", "20250107")

    with pytest.raises(ValueError, match="Longitude must be between"):
        nasa_client.validate_inputs(19.0, 185.0, "20250101", "20250107")

    with pytest.raises(ValueError, match="Start date cannot be after end date"):
        nasa_client.validate_inputs(19.0, 73.0, "20250110", "20250101")

def test_protected_endpoints_require_auth():
    # Attempt ingest without Auth header
    res_ingest = client.post("/api/nasa/ingest", json={
        "latitude": 19.9975,
        "longitude": 73.7898,
        "start_date": "20250101",
        "end_date": "20250107",
        "community": "AG"
    })
    assert res_ingest.status_code == 401

    # Attempt query without Auth header
    res_obs = client.get("/api/nasa/observations?latitude=19.9975&longitude=73.7898")
    assert res_obs.status_code == 401

def test_idempotent_upsert_mocked():
    async def _run():
        db = TestingSessionLocal()
        mock_payload = {
            "status": "success",
            "latitude": 19.9975,
            "longitude": 73.7898,
            "community": "AG",
            "start_date": "20250101",
            "end_date": "20250101",
            "parameters": ["T2M", "RH2M"],
            "observations": [
                {
                    "latitude": 19.9975,
                    "longitude": 73.7898,
                    "community": "AG",
                    "observation_date": "2025-01-01",
                    "parameter": "T2M",
                    "value": 21.27,
                    "unit": "C",
                    "source": "NASA_POWER_DAILY",
                    "retrieval_timestamp": "2026-10-09T23:00:00Z"
                }
            ],
            "raw_payload": {}
        }

        with patch.object(NASAPowerClient, "fetch_daily_power_data", new_callable=AsyncMock) as mock_fetch:
            mock_fetch.return_value = mock_payload
            # Ingest 1
            res1 = await NASAService.ingest_nasa_data(db, 19.9975, 73.7898, "20250101", "20250101", "AG")
            assert res1["total_observations_saved"] == 1

            obs1 = NASAService.get_stored_nasa_observations(db, 19.9975, 73.7898, "20250101", "20250101", "AG")
            assert len(obs1) == 1
            assert obs1[0]["value"] == 21.27

            # Update value in mock payload to test idempotent update
            mock_payload["observations"][0]["value"] = 22.50
            res2 = await NASAService.ingest_nasa_data(db, 19.9975, 73.7898, "20250101", "20250101", "AG")
            assert res2["total_observations_saved"] == 1

            obs2 = NASAService.get_stored_nasa_observations(db, 19.9975, 73.7898, "20250101", "20250101", "AG")
            assert len(obs2) == 1
            assert obs2[0]["value"] == 22.50  # Updated without creating duplicate row

    asyncio.run(_run())
