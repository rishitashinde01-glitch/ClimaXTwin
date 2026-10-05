from pydantic import BaseModel
from typing import Optional
from uuid import UUID
from datetime import datetime

class PredictionRead(BaseModel):
    id: UUID
    climate_record_id: Optional[UUID] = None
    metric_name: str
    predicted_value: float
    confidence: Optional[float] = None
    horizon_hours: float
    target_timestamp: datetime
    created_at: datetime

    class Config:
        from_attributes = True

class AnomalyRead(BaseModel):
    id: UUID
    climate_record_id: UUID
    metric_name: str
    anomaly_score: float
    severity: str
    description: Optional[str] = None
    detected_at: datetime

    class Config:
        from_attributes = True
