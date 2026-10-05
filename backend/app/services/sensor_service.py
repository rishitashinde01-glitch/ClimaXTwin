"""
sensor_service.py - ClimaXTwin
Full sensor ingestion, simulation, status, history, offline detection.
"""

import random
import datetime
from typing import Dict, Any, List, Optional

from sqlalchemy import func
from app.database.database import SessionLocal
from app.models.sensor import SensorDevice, SensorReading
from app.core.config import settings


def _device_status(last_seen: Optional[datetime.datetime]) -> str:
    """Returns 'online' or 'offline' based on SENSOR_OFFLINE_TIMEOUT (ms)."""
    if last_seen is None:
        return "offline"
    elapsed_ms = (datetime.datetime.utcnow() - last_seen).total_seconds() * 1000
    return "offline" if elapsed_ms > settings.SENSOR_OFFLINE_TIMEOUT else "online"


class SensorService:
    """Service managing ESP32 IoT sensor telemetry ingestion, storage and querying."""

    @staticmethod
    def ingest_telemetry(payload: Dict[str, Any]) -> Dict[str, Any]:
        db = SessionLocal()
        try:
            device_code = payload.get("device_code", "ESP32_UNKNOWN")
            is_simulated = bool(payload.get("simulated", False))
            device = db.query(SensorDevice).filter(SensorDevice.device_code == device_code).first()
            if not device:
                device = SensorDevice(
                    device_code=device_code,
                    device_type=payload.get("device_type", "esp32_node"),
                    status="online",
                    last_seen=datetime.datetime.utcnow(),
                )
                db.add(device)
                db.flush()
            else:
                device.status = "online"
                device.last_seen = datetime.datetime.utcnow()
            reading = SensorReading(
                sensor_id=device.id,
                temperature=payload.get("temperature"),
                humidity=payload.get("humidity"),
                pressure=payload.get("pressure"),
                air_quality_pm25=payload.get("pm25"),
                air_quality_pm10=payload.get("pm10"),
                soil_moisture=payload.get("soil_moisture"),
                rainfall_rate=payload.get("rainfall"),
                timestamp=datetime.datetime.utcnow(),
            )
            db.add(reading)
            db.commit()
            db.refresh(reading)
            return {
                "status": "ingested",
                "device_code": device_code,
                "reading_id": str(reading.id),
                "simulated": is_simulated,
                "timestamp": reading.timestamp.isoformat() + "Z",
            }
        except Exception as exc:
            db.rollback()
            return {"status": "error", "error": str(exc)}
        finally:
            db.close()

    @staticmethod
    def ingest_sensor_reading(payload: Dict[str, Any]) -> Dict[str, Any]:
        return SensorService.ingest_telemetry(payload)

    @staticmethod
    def list_active_sensors() -> List[Dict[str, Any]]:
        db = SessionLocal()
        try:
            devices = db.query(SensorDevice).all()
            return [
                {
                    "device_code": d.device_code,
                    "device_type": d.device_type,
                    "status": _device_status(d.last_seen),
                    "last_seen": d.last_seen.isoformat() + "Z" if d.last_seen else None,
                }
                for d in devices
            ]
        finally:
            db.close()

    @staticmethod
    def get_latest_readings() -> Dict[str, Any]:
        db = SessionLocal()
        try:
            sub = (
                db.query(SensorReading.sensor_id, func.max(SensorReading.timestamp).label("max_ts"))
                .group_by(SensorReading.sensor_id)
                .subquery()
            )
            rows = (
                db.query(SensorReading, SensorDevice)
                .join(SensorDevice, SensorReading.sensor_id == SensorDevice.id)
                .join(sub, (SensorReading.sensor_id == sub.c.sensor_id) & (SensorReading.timestamp == sub.c.max_ts))
                .all()
            )
            result = {}
            for reading, device in rows:
                result[device.device_code] = {
                    "temperature": reading.temperature,
                    "humidity": reading.humidity,
                    "pressure": reading.pressure,
                    "pm25": reading.air_quality_pm25,
                    "pm10": reading.air_quality_pm10,
                    "soil_moisture": reading.soil_moisture,
                    "rainfall": reading.rainfall_rate,
                    "timestamp": reading.timestamp.isoformat() + "Z" if reading.timestamp else None,
                    "device_status": _device_status(device.last_seen),
                    "source": settings.SENSOR_MODE,
                }
            if not result and settings.SENSOR_MODE == "simulation":
                sim = SensorService.generate_simulated_reading()
                result[sim["device_code"]] = {**sim, "device_status": "simulated"}
            return result
        finally:
            db.close()

    @staticmethod
    def get_history(device_code: Optional[str] = None, limit: int = 100) -> List[Dict[str, Any]]:
        db = SessionLocal()
        try:
            query = db.query(SensorReading, SensorDevice).join(SensorDevice, SensorReading.sensor_id == SensorDevice.id)
            if device_code:
                query = query.filter(SensorDevice.device_code == device_code)
            rows = query.order_by(SensorReading.timestamp.desc()).limit(limit).all()
            return [
                {
                    "device_code": device.device_code,
                    "timestamp": reading.timestamp.isoformat() + "Z" if reading.timestamp else None,
                    "temperature": reading.temperature,
                    "humidity": reading.humidity,
                    "pressure": reading.pressure,
                    "pm25": reading.air_quality_pm25,
                    "pm10": reading.air_quality_pm10,
                    "soil_moisture": reading.soil_moisture,
                    "rainfall": reading.rainfall_rate,
                    "source": settings.SENSOR_MODE,
                }
                for reading, device in rows
            ]
        finally:
            db.close()

    @staticmethod
    def get_device(device_code: str) -> Dict[str, Any]:
        db = SessionLocal()
        try:
            device = db.query(SensorDevice).filter(SensorDevice.device_code == device_code).first()
            if not device:
                return {"error": f"Device '{device_code}' not found"}
            latest = db.query(SensorReading).filter(SensorReading.sensor_id == device.id).order_by(SensorReading.timestamp.desc()).first()
            return {
                "device_code": device.device_code,
                "device_type": device.device_type,
                "status": _device_status(device.last_seen),
                "last_seen": device.last_seen.isoformat() + "Z" if device.last_seen else None,
                "latest_reading": {
                    "temperature": latest.temperature,
                    "humidity": latest.humidity,
                    "pressure": latest.pressure,
                    "pm25": latest.air_quality_pm25,
                    "pm10": latest.air_quality_pm10,
                    "soil_moisture": latest.soil_moisture,
                    "rainfall": latest.rainfall_rate,
                    "timestamp": latest.timestamp.isoformat() + "Z" if latest.timestamp else None,
                } if latest else None,
            }
        finally:
            db.close()

    @staticmethod
    def get_status() -> Dict[str, Any]:
        db = SessionLocal()
        try:
            devices = db.query(SensorDevice).all()
            device_statuses = [
                {
                    "device_code": d.device_code,
                    "device_type": d.device_type,
                    "status": _device_status(d.last_seen),
                    "last_seen": d.last_seen.isoformat() + "Z" if d.last_seen else None,
                }
                for d in devices
            ]
            online_count = sum(1 for d in device_statuses if d["status"] == "online")
            return {
                "mode": settings.SENSOR_MODE,
                "sensor_poll_interval_ms": settings.SENSOR_POLL_INTERVAL,
                "sensor_offline_timeout_ms": settings.SENSOR_OFFLINE_TIMEOUT,
                "total_devices": len(device_statuses),
                "online_devices": online_count,
                "offline_devices": len(device_statuses) - online_count,
                "devices": device_statuses,
            }
        finally:
            db.close()

    @staticmethod
    def generate_simulated_reading(device_code: str = "SIM-ESP32-001") -> Dict[str, Any]:
        """Generate a realistic simulated telemetry payload. Marked simulated: True. NOT real sensor data."""
        return {
            "device_code": device_code,
            "device_type": "simulated_esp32",
            "temperature": round(random.uniform(18.0, 38.0), 1),
            "humidity": round(random.uniform(25.0, 90.0), 1),
            "pressure": round(random.uniform(985.0, 1035.0), 1),
            "pm25": round(random.uniform(3.0, 150.0), 1),
            "pm10": round(random.uniform(6.0, 250.0), 1),
            "soil_moisture": round(random.uniform(5.0, 75.0), 1),
            "rainfall": round(random.uniform(0.0, 15.0), 2),
            "air_quality_index": round(random.uniform(0.0, 500.0), 1),
            "timestamp": datetime.datetime.utcnow().isoformat() + "Z",
            "simulated": True,
            "source": "simulation",
        }
