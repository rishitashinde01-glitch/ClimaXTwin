"""
agriculture.py - ClimaXTwin
FastAPI route definitions for 3D precision microclimate, simulation advisories,
ISRIC SoilGrids integration, and history ingestion/export.
"""

from fastapi import APIRouter, Query, UploadFile, File, Form, Response, HTTPException
from typing import Optional, Dict, Any
from pydantic import BaseModel, Field

from app.services.agriculture_service import AgricultureService
from app.services.agriculture_import_service import AgricultureImportService
from app.integrations.soilgrids.client import SoilGridsClient
from app.integrations.agronomy.agronomy_engine import AgronomyEngine, CROP_AGRONOMIC_PROFILES

router = APIRouter()


class SimulationAdvisoryRequest(BaseModel):
    crop_name: str = Field(default="Wheat")
    growth_stage: str = Field(default="Vegetative")
    soil_moisture: float = Field(default=35.0, ge=0.0, le=100.0)
    temperature: float = Field(default=28.0, ge=-15.0, le=60.0)
    humidity: float = Field(default=55.0, ge=0.0, le=100.0)
    light_lux: Optional[float] = Field(default=35000.0, ge=0.0)
    rainfall_detected: bool = Field(default=False)
    rainfall_amount_mm: float = Field(default=0.0, ge=0.0)
    irrigation_state: bool = Field(default=False)
    area_hectares: float = Field(default=2.5, gt=0.0)


@router.get("/plots", response_model=list)
def get_plots():
    """GET /api/agriculture/plots - Retrieve all farm plots with live telemetry and advisories."""
    return AgricultureService.get_all_plots()


@router.get("/plots/{plot_code}", response_model=dict)
def get_plot_details(plot_code: str):
    """GET /api/agriculture/plots/{plot_code} - Retrieve complete plot agronomy details."""
    res = AgricultureService.get_plot_details(plot_code.upper())
    if not res:
        raise HTTPException(status_code=404, detail=f"Plot '{plot_code}' not found")
    return res


@router.post("/simulate-advisory", response_model=dict)
def evaluate_simulation_advisory(req: SimulationAdvisoryRequest):
    """
    POST /api/agriculture/simulate-advisory
    Evaluates simulation inputs in real-time without reloading or altering DB state.
    """
    return AgronomyEngine.evaluate_plot(
        crop_name=req.crop_name,
        growth_stage=req.growth_stage,
        current_soil_moisture=req.soil_moisture,
        temperature=req.temperature,
        humidity=req.humidity,
        light_lux=req.light_lux,
        rainfall_detected=req.rainfall_detected,
        rainfall_amount_mm=req.rainfall_amount_mm,
        area_hectares=req.area_hectares,
    )


@router.get("/crop-profiles", response_model=dict)
def get_crop_profiles():
    """GET /api/agriculture/crop-profiles - Retrieve ICAR & FAO crop benchmarks and stage thresholds."""
    return CROP_AGRONOMIC_PROFILES


@router.get("/soilgrids", response_model=dict)
def get_soilgrids_data(
    latitude: float = Query(21.1458, description="Latitude"),
    longitude: float = Query(79.0882, description="Longitude"),
):
    """GET /api/agriculture/soilgrids - Query ISRIC SoilGrids 2.0 (pH, OC, N, clay/sand/silt)."""
    return SoilGridsClient.get_soil_properties(latitude=latitude, longitude=longitude)


@router.get("/history", response_model=dict)
def get_history(
    plot_code: Optional[str] = Query(None, description="Filter by plot code (PLOT-A, PLOT-B)"),
    source: Optional[str] = Query(None, description="Filter by data source"),
    date_from: Optional[str] = Query(None, description="ISO start date"),
    date_to: Optional[str] = Query(None, description="ISO end date"),
    limit: int = Query(200, ge=1, le=1000),
):
    """GET /api/agriculture/history - Filterable environmental, soil-test, and irrigation timeline."""
    return AgricultureService.get_history(
        plot_code=plot_code,
        source=source,
        date_from=date_from,
        date_to=date_to,
        limit=limit,
    )


@router.post("/import/preview", response_model=dict)
async def preview_import(file: UploadFile = File(...)):
    """POST /api/agriculture/import/preview - Dry-run validation and row preview of CSV, JSON, or PDF."""
    filename = file.filename or "upload.csv"
    contents = await file.read()

    if filename.lower().endswith(".pdf"):
        return AgricultureImportService.preview_pdf(contents, filename)
    else:
        text = contents.decode("utf-8", errors="replace")
        return AgricultureImportService.preview_csv_or_json(text, filename)


@router.post("/import/commit", response_model=dict)
async def commit_import(
    file: UploadFile = File(...),
    plot_code: str = Form("PLOT-A"),
    source_name: str = Form("Manual Ingestion"),
):
    """POST /api/agriculture/import/commit - Validates and persists uploaded records to database."""
    filename = file.filename or "upload.csv"
    contents = await file.read()

    if filename.lower().endswith(".pdf"):
        return AgricultureImportService.commit_pdf(contents, filename, plot_code=plot_code)
    else:
        text = contents.decode("utf-8", errors="replace")
        return AgricultureImportService.commit_csv_or_json(text, filename, source_name=source_name)


@router.get("/export/csv")
def export_csv(
    plot_code: Optional[str] = Query(None),
    source: Optional[str] = Query(None),
    date_from: Optional[str] = Query(None),
    date_to: Optional[str] = Query(None),
):
    """GET /api/agriculture/export/csv - Stream formatted CSV export of historical records."""
    csv_data = AgricultureImportService.export_csv(
        plot_code=plot_code,
        source=source,
        date_from=date_from,
        date_to=date_to,
    )
    return Response(
        content=csv_data,
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=climaxtwin_environmental_history.csv"},
    )
