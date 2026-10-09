from fastapi import APIRouter, Depends, HTTPException, Header, status, Query
from typing import Optional, List
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.schemas.nasa import NasaIngestRequest, NasaObservationSchema, NasaIngestSummaryResponse
from app.services.nasa_service import NASAService
from app.services.auth_service import AuthService

router = APIRouter()

def verify_authenticated_user(authorization: Optional[str] = Header(None)) -> dict:
    """Dependency enforcing Bearer JWT token authentication."""
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing or invalid Authorization header."
        )
    token = authorization.split("Bearer ")[1]
    payload = AuthService.verify_token(token)
    if not payload or not payload.get("sub"):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired session token."
        )
    return payload

@router.post("/ingest", response_model=NasaIngestSummaryResponse, status_code=status.HTTP_200_OK)
async def ingest_nasa_power_data(
    payload: NasaIngestRequest,
    db: Session = Depends(get_db),
    user: dict = Depends(verify_authenticated_user)
):
    """Protected endpoint to trigger NASA POWER Daily API ingestion and store observations."""
    try:
        summary = await NASAService.ingest_nasa_data(
            db=db,
            lat=payload.latitude,
            lon=payload.longitude,
            start=payload.start_date,
            end=payload.end_date,
            community=payload.community
        )
        return summary
    except ValueError as val_err:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=str(val_err))
    except Exception as exc:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=f"NASA Ingestion failed: {str(exc)}")

@router.get("/observations", response_model=List[NasaObservationSchema], status_code=status.HTTP_200_OK)
def get_nasa_power_observations(
    latitude: float = Query(..., description="Latitude (-90.0 to 90.0)", ge=-90.0, le=90.0),
    longitude: float = Query(..., description="Longitude (-180.0 to 180.0)", ge=-180.0, le=180.0),
    start_date: Optional[str] = Query(None, description="Start date (YYYYMMDD or YYYY-MM-DD)"),
    end_date: Optional[str] = Query(None, description="End date (YYYYMMDD or YYYY-MM-DD)"),
    community: str = Query("AG", description="NASA POWER Community (AG, RE, SB)"),
    parameter: Optional[str] = Query(None, description="Optional parameter filter (T2M, T2M_MAX, T2M_MIN, RH2M, PRECTOTCORR, WS10M)"),
    db: Session = Depends(get_db),
    user: dict = Depends(verify_authenticated_user)
):
    """Protected endpoint to query persisted NASA POWER daily observations."""
    try:
        records = NASAService.get_stored_nasa_observations(
            db=db,
            lat=latitude,
            lon=longitude,
            start=start_date,
            end=end_date,
            community=community,
            parameter=parameter
        )
        return records
    except ValueError as val_err:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=str(val_err))
    except Exception as exc:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=f"Failed to query NASA observations: {str(exc)}")
