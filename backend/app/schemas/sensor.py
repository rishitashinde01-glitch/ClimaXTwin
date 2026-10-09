"""sensor.py - ClimaXTwin Pydantic schemas for sensor telemetry."""

from pydantic import BaseModel
from typing import Optional
from uuid import UUID
from datetime import datetime


class SensorReadingCreate(BaseModel):
    """Telemetry payload from ESP32 (real or simulated)."""
    device_code: str
    device_type: Optional[str] = "esp32_node"
    temperature: Optional[float] = None      # DHT11 - Celsius
    humidity: Optional[float] = None         # DHT11 - %RH
    pressure: Optional[float] = None         # hPa
    pm25: Optional[float] = None             # PMS5003 - µg/m³
    pm10: Optional[float] = None             # PMS5003 - µg/m³
    soil_moisture: Optional[float] = None    # Capacitive sensor - %
    rainfall: Optional[float] = None         # Rain gauge - mm/h
    air_quality_index: Optional[float] = None  # MQ-135 raw analog
    simulated: Optional[bool] = False

    # Legacy field names for backward compat
    air_quality_pm25: Optional[float] = None
    air_quality_pm10: Optional[float] = None
    rainfall_rate: Optional[float] = None

    def model_dump(self, **kwargs):
        data = super().model_dump(**kwargs)
        # Normalize legacy field names
        if data.get("air_quality_pm25") is not None and data.get("pm25") is None:
            data["pm25"] = data["air_quality_pm25"]
        if data.get("air_quality_pm10") is not None and data.get("pm10") is None:
            data["pm10"] = data["air_quality_pm10"]
        if data.get("rainfall_rate") is not None and data.get("rainfall") is None:
            data["rainfall"] = data["rainfall_rate"]
        return data


class SensorReadingRead(BaseModel):
    id: UUID
    sensor_id: UUID
    temperature: Optional[float] = None
    humidity: Optional[float] = None
    pressure: Optional[float] = None
    air_quality_pm25: Optional[float] = None
    air_quality_pm10: Optional[float] = None
    soil_moisture: Optional[float] = None
    rainfall_rate: Optional[float] = None
    timestamp: datetime

    class Config:
        from_attributes = True


class SensorDeviceRead(BaseModel):
    id: UUID
    device_code: str
    device_type: str
    status: str
    last_seen: Optional[datetime] = None

    class Config:
        from_attributes = True
