"""sensor.py - ClimaXTwin Pydantic schemas for sensor telemetry."""

from pydantic import BaseModel
from typing import Optional, Union
from uuid import UUID
from datetime import datetime


class SensorReadingCreate(BaseModel):
    """Telemetry payload from ESP32-S3 (real or simulated)."""
    device_code: str
    device_type: Optional[str] = "ESP32-S3-DevKit"
    display_type: Optional[str] = "LCD1602_I2C"

    # Sensor 1: BME280 Environmental Sensor
    bme280_temperature: Optional[float] = None
    bme280_humidity: Optional[float] = None
    bme280_pressure: Optional[float] = None

    # Sensor 2: BH1750 Ambient Light Sensor
    bh1750_illuminance: Optional[float] = None

    # Sensor 3: YL-83 Raindrop Sensor
    yl83_rain_detected: Optional[Union[bool, str]] = None
    yl83_rain_raw: Optional[float] = None
    yl83_rain_status: Optional[str] = None

    # Sensor 4: Capacitive Soil Moisture Sensor v1.2
    soil_moisture_percent: Optional[float] = None
    soil_moisture_raw: Optional[float] = None
    soil_condition: Optional[str] = None

    # Sensor 5: DS18B20 Waterproof Probe Temperature Sensor
    ds18b20_temperature: Optional[float] = None

    # Sensor 6: Analog pH Sensor Kit (E-201-C + pH-4502C)
    ph_value: Optional[float] = None
    ph_status: Optional[str] = None
    ph_calibration_status: Optional[str] = None

    # Sensor 7: Analog TDS Sensor Kit
    tds_ppm: Optional[float] = None
    tds_status: Optional[str] = None
    tds_calibration_status: Optional[str] = None

    # Sensor 8: Analog Turbidity Sensor Kit
    turbidity_raw: Optional[float] = None
    turbidity_ntu: Optional[float] = None
    water_clarity_status: Optional[str] = None

    # Physical Status & 3-Level LED Beacon
    led_status: Optional[str] = "GREEN"

    # Legacy & standard alias fields
    temperature: Optional[float] = None
    humidity: Optional[float] = None
    pressure: Optional[float] = None
    pm25: Optional[float] = None
    pm10: Optional[float] = None
    soil_moisture: Optional[float] = None
    rainfall: Optional[float] = None
    air_quality_index: Optional[float] = None
    simulated: Optional[bool] = False

    def model_dump(self, **kwargs):
        data = super().model_dump(**kwargs)
        # Cross-normalize alias fields
        if data.get("bme280_temperature") is not None and data.get("temperature") is None:
            data["temperature"] = data["bme280_temperature"]
        elif data.get("temperature") is not None and data.get("bme280_temperature") is None:
            data["bme280_temperature"] = data["temperature"]

        if data.get("bme280_humidity") is not None and data.get("humidity") is None:
            data["humidity"] = data["bme280_humidity"]
        elif data.get("humidity") is not None and data.get("bme280_humidity") is None:
            data["bme280_humidity"] = data["humidity"]

        if data.get("bme280_pressure") is not None and data.get("pressure") is None:
            data["pressure"] = data["bme280_pressure"]
        elif data.get("pressure") is not None and data.get("bme280_pressure") is None:
            data["bme280_pressure"] = data["pressure"]

        if data.get("soil_moisture_percent") is not None and data.get("soil_moisture") is None:
            data["soil_moisture"] = data["soil_moisture_percent"]
        elif data.get("soil_moisture") is not None and data.get("soil_moisture_percent") is None:
            data["soil_moisture_percent"] = data["soil_moisture"]

        return data


class SensorReadingRead(BaseModel):
    id: UUID
    sensor_id: UUID
    bme280_temperature: Optional[float] = None
    bme280_humidity: Optional[float] = None
    bme280_pressure: Optional[float] = None
    bh1750_illuminance: Optional[float] = None
    yl83_rain_detected: Optional[bool] = None
    yl83_rain_raw: Optional[float] = None
    yl83_rain_status: Optional[str] = None
    soil_moisture_percent: Optional[float] = None
    soil_moisture_raw: Optional[float] = None
    soil_condition: Optional[str] = None
    ds18b20_temperature: Optional[float] = None
    ph_value: Optional[float] = None
    ph_status: Optional[str] = None
    ph_calibration_status: Optional[str] = None
    tds_ppm: Optional[float] = None
    tds_status: Optional[str] = None
    tds_calibration_status: Optional[str] = None
    turbidity_raw: Optional[float] = None
    turbidity_ntu: Optional[float] = None
    water_clarity_status: Optional[str] = None
    led_status: Optional[str] = "GREEN"
    temperature: Optional[float] = None
    humidity: Optional[float] = None
    pressure: Optional[float] = None
    timestamp: datetime

    class Config:
        from_attributes = True


class SensorDeviceRead(BaseModel):
    id: UUID
    device_code: str
    device_type: str
    display_type: Optional[str] = "LCD1602_I2C"
    status: str
    last_seen: Optional[datetime] = None

    class Config:
        from_attributes = True

