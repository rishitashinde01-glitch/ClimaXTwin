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
def get_climate_summary(period: str = "24h"):
    """GET /api/climate/summary - Retrieve climate analytics summary for selected period (24h, 7d, 30d)."""
    return ClimateService.get_climate_summary(period=period)

