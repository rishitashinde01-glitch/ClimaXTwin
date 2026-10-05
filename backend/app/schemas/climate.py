from pydantic import BaseModel
from typing import Optional
from uuid import UUID
from datetime import datetime

class LocationCreate(BaseModel):
    name: str
    latitude: float
    longitude: float
    elevation: Optional[float] = None
    city: Optional[str] = None
    country: Optional[str] = None

class LocationRead(LocationCreate):
    id: UUID
    user_id: Optional[UUID] = None
    created_at: datetime

    class Config:
        from_attributes = True

class ClimateRecordRead(BaseModel):
    id: UUID
    location_id: UUID
    avg_temperature: Optional[float] = None
    humidity: Optional[float] = None
    pressure: Optional[float] = None
    precipitation: Optional[float] = None
    aqi: Optional[float] = None
    pm25: Optional[float] = None
    pm10: Optional[float] = None
    soil_moisture: Optional[float] = None
    timestamp: datetime

    class Config:
        from_attributes = True
