from pydantic import BaseModel, Field, field_validator
from typing import Optional, List
import re
from datetime import datetime

class NasaIngestRequest(BaseModel):
    latitude: float = Field(..., description="Latitude (-90.0 to 90.0)", example=19.9975)
    longitude: float = Field(..., description="Longitude (-180.0 to 180.0)", example=73.7898)
    start_date: str = Field(..., description="Start date (YYYYMMDD or YYYY-MM-DD)", example="20250101")
    end_date: str = Field(..., description="End date (YYYYMMDD or YYYY-MM-DD)", example="20250107")
    community: str = Field("AG", description="NASA POWER Community (AG, RE, SB)", example="AG")

    @field_validator("latitude")
    def validate_lat(cls, v):
        if not (-90.0 <= v <= 90.0):
            raise ValueError("Latitude must be between -90.0 and 90.0")
        return round(v, 4)

    @field_validator("longitude")
    def validate_lon(cls, v):
        if not (-180.0 <= v <= 180.0):
            raise ValueError("Longitude must be between -180.0 and 180.0")
        return round(v, 4)

    @field_validator("community")
    def validate_comm(cls, v):
        allowed = {"AG", "RE", "SB"}
        upper = v.upper().strip()
        if upper not in allowed:
            raise ValueError(f"Community must be one of: {', '.join(allowed)}")
        return upper

    @field_validator("start_date", "end_date")
    def validate_date_fmt(cls, v):
        clean = v.replace("-", "").strip()
        if not re.match(r"^\d{8}$", clean):
            raise ValueError("Date format must be YYYYMMDD or YYYY-MM-DD")
        return clean

class NasaObservationSchema(BaseModel):
    id: str
    latitude: float
    longitude: float
    community: str
    observation_date: str
    parameter: str
    value: Optional[float]
    unit: str
    source: str
    retrieval_timestamp: str

    class Config:
        from_attributes = True

class NasaIngestSummaryResponse(BaseModel):
    status: str
    latitude: float
    longitude: float
    community: str
    start_date: str
    end_date: str
    parameters: List[str]
    total_observations_saved: int
    source: str
