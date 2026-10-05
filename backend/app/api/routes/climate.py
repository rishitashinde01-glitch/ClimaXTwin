from fastapi import APIRouter
from app.services.climate_service import ClimateService

router = APIRouter()

@router.get("/current", response_model=dict)
def get_current_climate():
    """GET /api/climate/current - Retrieve current consolidated climate metrics."""
    return ClimateService.get_current_climate()

@router.get("/history", response_model=list)
def get_climate_history():
    """GET /api/climate/history - Retrieve historical climate records."""
    return ClimateService.get_climate_history()

@router.get("/summary", response_model=dict)
def get_climate_summary():
    """GET /api/climate/summary - Retrieve climate analytics summary."""
    return ClimateService.get_climate_summary()
