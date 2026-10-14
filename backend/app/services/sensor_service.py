"""
sensor_service.py - ClimaXTwin
Full sensor ingestion, simulation, status, history, offline detection for ESP32-S3 node.
"""

import random
import datetime
from typing import Dict, Any, List, Optional

from sqlalchemy import func
from app.database.database import SessionLocal
from app.models.sensor import SensorDevice, SensorReading
from app.core.config import settings
from app.services.alert_rules import AlertEngine


def _device_status(last_seen: Optional[datetime.datetime]) -> str:
    """Returns 'online' or 'offline' based on SENSOR_OFFLINE_TIMEOUT (ms)."""
    if last_seen is None:
        return "offline"
    elapsed_ms = (datetime.datetime.utcnow() - last_seen).total_seconds() * 1000
    return "offline" if elapsed_ms > settings.SENSOR_OFFLINE_TIMEOUT else "online"


def _compute_led_status(payload: Dict[str, Any]) -> str:
    """
    Computes 3-level LED alert beacon status:
    - GREEN: Normal operational parameters
    - YELLOW: Warning (threshold deviation or missing/uncalibrated values)
    - RED: Critical (severe environmental violation or sensor fault)
    """
    temp = payload.get("bme280_temperature") or payload.get("temperature")
    soil = payload.get("soil_moisture_percent") or payload.get("soil_moisture")
    ph = payload.get("ph_value")
    tds = payload.get("tds_ppm")
    turbidity = payload.get("turbidity_ntu")

    # Critical thresholds -> RED
    if (temp is not None and (temp > 45.0 or temp < 0.0)) or \
       (soil is not None and soil < 10.0) or \
       (ph is not None and (ph < 4.0 or ph > 10.0)) or \
       (tds is not None and tds > 1000.0) or \
       (turbidity is not None and turbidity > 200.0):
        return "RED"

    # Warning thresholds -> YELLOW
    if (temp is not None and (temp > 35.0 or temp < 10.0)) or \
       (soil is not None and soil < 25.0) or \
       (ph is not None and (ph < 6.0 or ph > 8.5)) or \
       (tds is not None and tds > 500.0) or \
       (turbidity is not None and turbidity > 50.0):
        return "YELLOW"

    return "GREEN"


class SensorService:
    """Service managing ESP32-S3 IoT sensor telemetry ingestion, storage and querying."""

    @staticmethod
    def ingest_telemetry(payload: Dict[str, Any]) -> Dict[str, Any]:
        db = SessionLocal()
        try:
            device_code = payload.get("device_code", "ESP32_S3_001")
            is_simulated = bool(payload.get("simulated", False))
            device_type = payload.get("device_type", "ESP32-S3-DevKit")
            display_type = payload.get("display_type", "LCD1602_I2C")

            device = db.query(SensorDevice).filter(SensorDevice.device_code == device_code).first()
            if not device:
                device = SensorDevice(
                    device_code=device_code,
                    device_type=device_type,
                    display_type=display_type,
                    status="online",
                    last_seen=datetime.datetime.utcnow(),
                )
                db.add(device)
                db.flush()
            else:
                device.device_type = device_type
                device.display_type = display_type
                device.status = "online"
                device.last_seen = datetime.datetime.utcnow()

            led_state = payload.get("led_status") or _compute_led_status(payload)

            reading = SensorReading(
                sensor_id=device.id,
                # Sensor 1: BME280
                bme280_temperature=payload.get("bme280_temperature") or payload.get("temperature"),
                bme280_humidity=payload.get("bme280_humidity") or payload.get("humidity"),
                bme280_pressure=payload.get("bme280_pressure") or payload.get("pressure"),
                # Sensor 2: BH1750
                bh1750_illuminance=payload.get("bh1750_illuminance"),
                # Sensor 3: YL-83 Raindrop
                yl83_rain_detected=payload.get("yl83_rain_detected"),
                yl83_rain_raw=payload.get("yl83_rain_raw"),
                yl83_rain_status=payload.get("yl83_rain_status"),
                # Sensor 4: Capacitive Soil Moisture v1.2
                soil_moisture_percent=payload.get("soil_moisture_percent") or payload.get("soil_moisture"),
                soil_moisture_raw=payload.get("soil_moisture_raw"),
                soil_condition=payload.get("soil_condition"),
                # Sensor 5: DS18B20 Temp Probe
                ds18b20_temperature=payload.get("ds18b20_temperature"),
                # Sensor 6: Analog pH Kit
                ph_value=payload.get("ph_value"),
                ph_status=payload.get("ph_status"),
                ph_calibration_status=payload.get("ph_calibration_status"),
                # Sensor 7: Analog TDS Kit
                tds_ppm=payload.get("tds_ppm"),
                tds_status=payload.get("tds_status"),
                tds_calibration_status=payload.get("tds_calibration_status"),
                # Sensor 8: Analog Turbidity Kit
                turbidity_raw=payload.get("turbidity_raw"),
                turbidity_ntu=payload.get("turbidity_ntu"),
                water_clarity_status=payload.get("water_clarity_status"),
                # Physical Status & LED Beacon
                led_status=led_state,
                # Legacy Aliased Fields
                temperature=payload.get("temperature") or payload.get("bme280_temperature"),
                humidity=payload.get("humidity") or payload.get("bme280_humidity"),
                pressure=payload.get("pressure") or payload.get("bme280_pressure"),
                air_quality_pm25=payload.get("pm25"),
                air_quality_pm10=payload.get("pm10"),
                soil_moisture=payload.get("soil_moisture") or payload.get("soil_moisture_percent"),
                rainfall_rate=payload.get("rainfall"),
                timestamp=datetime.datetime.utcnow(),
            )
            db.add(reading)
            db.commit()
            db.refresh(reading)

            # Evaluate against centralized alert rules
            try:
                AlertEngine.evaluate_full_telemetry(payload, is_offline=False)
            except Exception:
                pass

            return {
                "status": "ingested",
                "device_code": device_code,
                "reading_id": str(reading.id),
                "simulated": is_simulated,
                "led_status": led_state,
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
                    "display_type": d.display_type or "LCD1602_I2C",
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
                    # Sensor 1: BME280
                    "bme280_temperature": reading.bme280_temperature or reading.temperature,
                    "bme280_humidity": reading.bme280_humidity or reading.humidity,
                    "bme280_pressure": reading.bme280_pressure or reading.pressure,
                    # Sensor 2: BH1750
                    "bh1750_illuminance": reading.bh1750_illuminance,
                    # Sensor 3: YL-83 Raindrop
                    "yl83_rain_detected": reading.yl83_rain_detected,
                    "yl83_rain_raw": reading.yl83_rain_raw,
                    "yl83_rain_status": reading.yl83_rain_status,
                    # Sensor 4: Soil Moisture
                    "soil_moisture_percent": reading.soil_moisture_percent or reading.soil_moisture,
                    "soil_moisture_raw": reading.soil_moisture_raw,
                    "soil_condition": reading.soil_condition,
                    # Sensor 5: DS18B20 Temp Probe
                    "ds18b20_temperature": reading.ds18b20_temperature,
                    # Sensor 6: Analog pH Kit
                    "ph_value": reading.ph_value,
                    "ph_status": reading.ph_status,
                    "ph_calibration_status": reading.ph_calibration_status,
                    # Sensor 7: Analog TDS Kit
                    "tds_ppm": reading.tds_ppm,
                    "tds_status": reading.tds_status,
                    "tds_calibration_status": reading.tds_calibration_status,
                    # Sensor 8: Analog Turbidity Kit
                    "turbidity_raw": reading.turbidity_raw,
                    "turbidity_ntu": reading.turbidity_ntu,
                    "water_clarity_status": reading.water_clarity_status,
                    # Indicators
                    "led_status": reading.led_status or "GREEN",
                    "display_type": device.display_type or "LCD1602_I2C",
                    # Aliased
                    "temperature": reading.temperature or reading.bme280_temperature,
                    "humidity": reading.humidity or reading.bme280_humidity,
                    "pressure": reading.pressure or reading.bme280_pressure,
                    "soil_moisture": reading.soil_moisture or reading.soil_moisture_percent,
                    "rainfall": reading.rainfall_rate,
                    "pm25": reading.air_quality_pm25,
                    "pm10": reading.air_quality_pm10,
                    "timestamp": reading.timestamp.isoformat() + "Z" if reading.timestamp else None,
                    "device_status": _device_status(device.last_seen),
                    "source": settings.SENSOR_MODE,
                }
            if not result and settings.SENSOR_MODE == "simulation":
                sim = SensorService.generate_simulated_reading()
                result[sim["device_code"]] = {**sim, "device_status": "simulated"}

            # Evaluate each device through AlertEngine
            for dev_code, dev_payload in result.items():
                is_off = dev_payload.get("device_status") == "offline"
                try:
                    dev_payload["alerts_evaluation"] = AlertEngine.evaluate_full_telemetry(dev_payload, is_offline=is_off)
                except Exception:
                    pass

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
                    "bme280_temperature": reading.bme280_temperature or reading.temperature,
                    "bme280_humidity": reading.bme280_humidity or reading.humidity,
                    "bme280_pressure": reading.bme280_pressure or reading.pressure,
                    "bh1750_illuminance": reading.bh1750_illuminance,
                    "yl83_rain_detected": reading.yl83_rain_detected,
                    "soil_moisture_percent": reading.soil_moisture_percent or reading.soil_moisture,
                    "ds18b20_temperature": reading.ds18b20_temperature,
                    "ph_value": reading.ph_value,
                    "tds_ppm": reading.tds_ppm,
                    "turbidity_ntu": reading.turbidity_ntu,
                    "led_status": reading.led_status or "GREEN",
                    "temperature": reading.temperature or reading.bme280_temperature,
                    "humidity": reading.humidity or reading.bme280_humidity,
                    "soil_moisture": reading.soil_moisture or reading.soil_moisture_percent,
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
                "display_type": device.display_type or "LCD1602_I2C",
                "status": _device_status(device.last_seen),
                "last_seen": device.last_seen.isoformat() + "Z" if device.last_seen else None,
                "latest_reading": {
                    "bme280_temperature": latest.bme280_temperature or latest.temperature,
                    "bme280_humidity": latest.bme280_humidity or latest.humidity,
                    "bme280_pressure": latest.bme280_pressure or latest.pressure,
                    "bh1750_illuminance": latest.bh1750_illuminance,
                    "yl83_rain_detected": latest.yl83_rain_detected,
                    "soil_moisture_percent": latest.soil_moisture_percent or latest.soil_moisture,
                    "ds18b20_temperature": latest.ds18b20_temperature,
                    "ph_value": latest.ph_value,
                    "tds_ppm": latest.tds_ppm,
                    "turbidity_ntu": latest.turbidity_ntu,
                    "led_status": latest.led_status or "GREEN",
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
                    "display_type": d.display_type or "LCD1602_I2C",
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
    def generate_simulated_reading(device_code: str = "SIM-ESP32-S3-001") -> Dict[str, Any]:
        """Generate a realistic simulated telemetry payload for all 8 sensors. Marked simulated: True."""
        rain_detected = random.choice([True, False, False, False])
        rain_raw = round(random.uniform(500.0, 1800.0) if rain_detected else random.uniform(3500.0, 4095.0), 1)
        rain_status = "Rain Detected" if rain_detected else "No Rain"

        soil_pct = round(random.uniform(22.0, 68.0), 1)
        soil_raw = round(3500.0 - (soil_pct * 25.0), 1)
        soil_cond = "Dry" if soil_pct < 30.0 else ("Wet" if soil_pct > 60.0 else "Moderate")

        ph_val = round(random.uniform(6.5, 7.8), 2)
        ph_stat = "Neutral" if 6.5 <= ph_val <= 7.5 else ("Acidic" if ph_val < 6.5 else "Alkaline")

        tds_val = round(random.uniform(140.0, 380.0), 1)
        tds_stat = "Good Water Quality" if tds_val < 300.0 else "Moderate Mineral Content"

        turb_raw = round(random.uniform(2800.0, 3300.0), 1)
        turb_ntu = round(random.uniform(0.5, 12.5), 1)
        clarity_stat = "Clear Water" if turb_ntu < 5.0 else "Slightly Turbid"

        temp_val = round(random.uniform(21.0, 32.5), 1)
        hum_val = round(random.uniform(40.0, 75.0), 1)
        press_val = round(random.uniform(995.0, 1025.0), 1)
        lux_val = round(random.uniform(450.0, 48000.0), 1)
        ds18b20_val = round(temp_val - random.uniform(0.5, 2.5), 1)

        payload = {
            "device_code": device_code,
            "device_type": "ESP32-S3-DevKit (N16R8)",
            "display_type": "LCD1602_I2C",
            # Sensor 1: BME280
            "bme280_temperature": temp_val,
            "bme280_humidity": hum_val,
            "bme280_pressure": press_val,
            # Sensor 2: BH1750
            "bh1750_illuminance": lux_val,
            # Sensor 3: YL-83
            "yl83_rain_detected": rain_detected,
            "yl83_rain_raw": rain_raw,
            "yl83_rain_status": rain_status,
            # Sensor 4: Soil Moisture
            "soil_moisture_percent": soil_pct,
            "soil_moisture_raw": soil_raw,
            "soil_condition": soil_cond,
            # Sensor 5: DS18B20
            "ds18b20_temperature": ds18b20_val,
            # Sensor 6: pH Kit
            "ph_value": ph_val,
            "ph_status": ph_stat,
            "ph_calibration_status": "Calibrated (Buffer 4.0/7.0/10.0)",
            # Sensor 7: TDS Kit
            "tds_ppm": tds_val,
            "tds_status": tds_stat,
            "tds_calibration_status": "Calibrated (1382 ppm solution)",
            # Sensor 8: Turbidity Kit
            "turbidity_raw": turb_raw,
            "turbidity_ntu": turb_ntu,
            "water_clarity_status": clarity_stat,
            # Physical Status & LED Beacon
            "led_status": "GREEN",
            # Standard Aliases
            "temperature": temp_val,
            "humidity": hum_val,
            "pressure": press_val,
            "soil_moisture": soil_pct,
            "rainfall": 2.5 if rain_detected else 0.0,
            "timestamp": datetime.datetime.utcnow().isoformat() + "Z",
            "simulated": True,
            "source": "simulation",
        }
        payload["led_status"] = _compute_led_status(payload)
        return payload

