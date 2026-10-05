from fastapi import APIRouter
from app.schemas.verification import VerificationCheckRequest
from app.services.verification_service import VerificationService

router = APIRouter()

@router.post("/check", response_model=dict)
def verify_reading(request: VerificationCheckRequest):
    """POST /api/verification/check - Validate telemetry payload against audit rules."""
    return VerificationService.verify_reading(request.model_dump())

@router.get("/status", response_model=dict)
def get_verification_status():
    """GET /api/verification/status - Retrieve verification audit engine metrics."""
    return VerificationService.get_verification_audit_status()
