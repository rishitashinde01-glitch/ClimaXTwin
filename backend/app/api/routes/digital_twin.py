from fastapi import APIRouter
from app.services.digital_twin_service import DigitalTwinService

router = APIRouter()

@router.get("/state", response_model=dict)
def get_digital_twin_state():
    """GET /api/digital-twin/state - Retrieve 3D spatial state and active node overlays."""
    return DigitalTwinService.get_digital_twin_state()

@router.get("/history", response_model=list)
def get_digital_twin_history():
    """GET /api/digital-twin/history - Retrieve historical spatial state timeline."""
    return DigitalTwinService.get_digital_twin_history()
