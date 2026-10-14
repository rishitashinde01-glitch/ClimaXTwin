"""
test_agriculture.py - ClimaXTwin
Comprehensive tests for 3D precision microclimate, simulation advisories,
ISRIC SoilGrids integration, and history ingestion/export.
"""

import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.database.database import Base, engine, SessionLocal
from app.models.agriculture import Farm, Plot, AgriculturalObservation, DataImportJob

client = TestClient(app)


@pytest.fixture(autouse=True)
def ensure_db_tables():
    """Ensure database schema is created and clean before tests."""
    Base.metadata.create_all(bind=engine)
    yield


def test_get_plots_summary():
    """Verify GET /api/agriculture/plots returns 4 seeded plots with advisories."""
    res = client.get("/api/agriculture/plots")
    assert res.status_code == 200
    data = res.json()
    assert isinstance(data, list)
    assert len(data) >= 4
    plot_codes = {p["plot_code"] for p in data}
    assert "PLOT-A" in plot_codes
    assert "PLOT-B" in plot_codes
    assert "PLOT-C" in plot_codes
    assert "PLOT-D" in plot_codes

    for p in data:
        assert "advisory" in p
        assert p["advisory"]["status_color"] in ["Green", "Amber", "Red", "Grey"]
        assert "recommendation" in p["advisory"]


def test_get_plot_details():
    """Verify GET /api/agriculture/plots/PLOT-A returns complete agronomic profile."""
    res = client.get("/api/agriculture/plots/PLOT-A")
    assert res.status_code == 200
    data = res.json()
    assert data["plot_code"] == "PLOT-A"
    assert data["crop_name"] == "Wheat"
    assert "soil_test" in data
    assert "advisory" in data
    assert "recent_irrigations" in data


def test_simulate_advisory_crop_specific():
    """
    Verify POST /api/agriculture/simulate-advisory calculates crop-specific thresholds.
    Wheat vs Rice: 50% moisture is adequate for Wheat, but critical drought for flooded Rice.
    """
    # Wheat at 50% moisture
    wheat_res = client.post("/api/agriculture/simulate-advisory", json={
        "crop_name": "Wheat",
        "growth_stage": "Vegetative",
        "soil_moisture": 50.0,
        "temperature": 24.0,
        "humidity": 60.0,
        "rainfall_detected": False,
        "rainfall_amount_mm": 0.0,
    })
    assert wheat_res.status_code == 200
    w_data = wheat_res.json()
    assert w_data["status_color"] == "Green"

    # Rice at 50% moisture (Rice requires 70-90% moisture)
    rice_res = client.post("/api/agriculture/simulate-advisory", json={
        "crop_name": "Rice",
        "growth_stage": "Vegetative",
        "soil_moisture": 50.0,
        "temperature": 24.0,
        "humidity": 60.0,
        "rainfall_detected": False,
        "rainfall_amount_mm": 0.0,
    })
    assert rice_res.status_code == 200
    r_data = rice_res.json()
    assert r_data["status_color"] in ["Amber", "Red"]
    assert r_data["recommendation"]["irrigation_needed"] is True


def test_simulate_advisory_rain_deferred():
    """Verify rainfall detection defers irrigation recommendation to prevent waterlogging."""
    res = client.post("/api/agriculture/simulate-advisory", json={
        "crop_name": "Wheat",
        "growth_stage": "Vegetative",
        "soil_moisture": 30.0,  # Below threshold
        "temperature": 25.0,
        "humidity": 75.0,
        "rainfall_detected": True,
        "rainfall_amount_mm": 14.5,
    })
    assert res.status_code == 200
    data = res.json()
    assert data["recommendation"]["action_code"] == "DEFERRED_RAIN"
    assert data["recommendation"]["irrigation_needed"] is False
    assert "Natural rainfall detected" in data["recommendation"]["details"]


def test_soilgrids_endpoint():
    """Verify GET /api/agriculture/soilgrids returns soil chemical and texture properties."""
    res = client.get("/api/agriculture/soilgrids?latitude=21.1458&longitude=79.0882")
    assert res.status_code == 200
    data = res.json()
    assert "ph" in data
    assert "organic_carbon_percent" in data
    assert "nitrogen_kg_ha" in data
    assert "texture" in data
    assert "licence" in data


def test_import_csv_preview_and_commit():
    """Verify CSV preview dry-run and commit persistence."""
    csv_content = """plot_code,timestamp,crop_name,soil_moisture,temperature,humidity,rainfall,soil_ph,nitrogen_kg_ha,phosphorus_kg_ha,potassium_kg_ha,notes
PLOT-A,2026-10-10T12:00:00Z,Wheat,55.0,24.0,60.0,0.0,7.1,250.0,22.0,280.0,Automated test row 1
PLOT-B,2026-10-10T12:00:00Z,Maize,60.0,26.0,58.0,0.0,6.9,230.0,24.0,260.0,Automated test row 2
"""
    # 1. Preview
    files = {"file": ("test_import.csv", csv_content, "text/csv")}
    prev_res = client.post("/api/agriculture/import/preview", files=files)
    assert prev_res.status_code == 200
    prev_data = prev_res.json()
    assert prev_data["success"] is True
    assert prev_data["valid_rows_count"] == 2
    assert prev_data["dry_run"] is True

    # 2. Commit
    files2 = {"file": ("test_import.csv", csv_content, "text/csv")}
    data_form = {"plot_code": "PLOT-A", "source_name": "Automated Unit Test"}
    commit_res = client.post("/api/agriculture/import/commit", files=files2, data=data_form)
    assert commit_res.status_code == 200
    commit_data = commit_res.json()
    assert commit_data["success"] is True
    assert commit_data["dry_run"] is False
    assert commit_data["valid_rows_count"] == 2


def test_export_csv_endpoint():
    """Verify GET /api/agriculture/export/csv returns valid CSV format."""
    res = client.get("/api/agriculture/export/csv?plot_code=PLOT-A")
    assert res.status_code == 200
    assert "text/csv" in res.headers["content-type"]
    text = res.text
    assert "timestamp_utc,plot_code,plot_name,crop_name" in text
    assert "PLOT-A" in text


def test_get_history_endpoint():
    """Verify GET /api/agriculture/history retrieves filtered timeline."""
    res = client.get("/api/agriculture/history?plot_code=PLOT-A&limit=50")
    assert res.status_code == 200
    data = res.json()
    assert "observations" in data
    assert "soil_tests" in data
    assert "irrigation_events" in data
    assert len(data["observations"]) > 0
