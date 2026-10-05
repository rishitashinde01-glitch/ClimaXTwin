from pydantic import BaseModel
from typing import Optional, List, Dict, Any
from uuid import UUID
from datetime import datetime

class VerificationCheckRequest(BaseModel):
    temperature: Optional[float] = None
    humidity: Optional[float] = None
    pressure: Optional[float] = None
    aqi: Optional[float] = None
    soil_moisture: Optional[float] = None
    timestamp: Optional[datetime] = None

class VerificationRecordRead(BaseModel):
    id: UUID
    climate_record_id: UUID
    status: str  # 'VALID', 'INVALID', 'SUSPICIOUS', 'MISSING'
    checked_rules: Optional[List[Dict[str, Any]]] = None
    notes: Optional[str] = None
    verified_at: datetime

    class Config:
        from_attributes = True
