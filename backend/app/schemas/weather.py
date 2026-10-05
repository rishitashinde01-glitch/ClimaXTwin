from pydantic import BaseModel
from typing import Optional, Dict, Any
from uuid import UUID
from datetime import datetime

class WeatherRecordRead(BaseModel):
    id: UUID
    location_id: UUID
    source: str
    temperature: Optional[float] = None
    humidity: Optional[float] = None
    pressure: Optional[float] = None
    description: Optional[str] = None
    raw_payload: Optional[Dict[str, Any]] = None
    fetched_at: datetime

    class Config:
        from_attributes = True
