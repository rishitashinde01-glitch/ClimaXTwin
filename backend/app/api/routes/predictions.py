from fastapi import APIRouter
from app.services.prediction_service import PredictionService

router = APIRouter()

@router.get("", response_model=dict)
def get_predictions():
    """GET /api/predictions - Retrieve time-series forecasting records."""
    return PredictionService.get_predictions()

@router.post("/run", response_model=dict)
def trigger_prediction_job():
    """POST /api/predictions/run - Trigger ML forecasting and anomaly model run."""
    return PredictionService.run_prediction_job()
