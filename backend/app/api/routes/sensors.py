"""
sensors.py - ClimaXTwin sensor API routes
Provides: POST /telemetry, GET /latest, GET /history, GET /status, GET /{device_code}
"""

from fastapi import APIRouter, Query
from typing import Optional
from app.schemas.sensor import SensorReadingCreate
from app.services.sensor_service import SensorService
from app.core.config import settings

router = APIRouter()


@router.post("/telemetry", response_model=dict)
def receive_telemetry(reading: SensorReadingCreate):
    """
    POST /api/sensors/telemetry
    Ingest real IoT telemetry from ESP32.
    Also accepts simulation payloads (set simulated=true).
    """
    return SensorService.ingest_telemetry(reading.model_dump())


# Keep legacy /data endpoint for backward compat
@router.post("/data", response_model=dict)
def receive_sensor_data(reading: SensorReadingCreate):
    """POST /api/sensors/data - Legacy endpoint, same as /telemetry."""
    return SensorService.ingest_telemetry(reading.model_dump())


@router.get("", response_model=list)
def list_sensors():
    """GET /api/sensors - List all sensor hardware nodes with live status."""
    return SensorService.list_active_sensors()


@router.get("/status", response_model=dict)
def get_sensor_status():
    """
    GET /api/sensors/status
    Returns: mode (simulation|real), poll interval, offline timeout,
             device count, per-device online/offline status.
    """
    return SensorService.get_status()


@router.get("/latest", response_model=dict)
def get_latest_sensor_readings():
    """
    GET /api/sensors/latest
    Returns most recent reading per sensor node.
    In simulation mode with no DB data, returns generated simulation values.
    """
    return SensorService.get_latest_readings()


@router.get("/history", response_model=list)
def get_sensor_history(
    device_code: Optional[str] = Query(None, description="Filter by device code"),
    limit: int = Query(100, ge=1, le=1000, description="Max records to return"),
):
    """
    GET /api/sensors/history
    Returns recent telemetry history, optionally filtered by device_code.
    """
    return SensorService.get_history(device_code=device_code, limit=limit)


@router.get("/simulate", response_model=dict)
def get_simulated_reading(device_code: str = Query("SIM-ESP32-001")):
    """
    GET /api/sensors/simulate
    Returns a single deterministic simulation payload (does NOT persist).
    Use for testing the ESP32 JSON format.
    """
    data = SensorService.generate_simulated_reading(device_code=device_code)
    return data


@router.get("/{device_code}", response_model=dict)
def get_device(device_code: str):
    """
    GET /api/sensors/{device_code}
    Returns device info + latest reading for a single node.
    """
    return SensorService.get_device(device_code)
