import datetime
from sqlalchemy import Column, String, Float, Boolean, DateTime, ForeignKey
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
import uuid
from app.database.database import Base

class SensorDevice(Base):
    __tablename__ = "sensor_devices"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    location_id = Column(UUID(as_uuid=True), ForeignKey("locations.id", ondelete="SET NULL"), nullable=True)
    device_code = Column(String(100), unique=True, nullable=False, index=True)
    device_type = Column(String(100), nullable=False, default="ESP32-S3-DevKit")  # ESP32-S3 DevKit
    display_type = Column(String(50), default="LCD1602_I2C")  # 'LCD1602_I2C', 'OLED_SSD1306', 'NONE'
    status = Column(String(50), default="active")  # 'active', 'offline', 'maintenance'
    last_seen = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), default=datetime.datetime.utcnow)

    # Relationships
    location = relationship("Location", back_populates="sensor_devices")
    readings = relationship("SensorReading", back_populates="sensor", cascade="all, delete-orphan")


class SensorReading(Base):
    __tablename__ = "sensor_readings"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    sensor_id = Column(UUID(as_uuid=True), ForeignKey("sensor_devices.id", ondelete="CASCADE"), nullable=False)

    # Sensor 1: BME280 Environmental Sensor
    bme280_temperature = Column(Float, nullable=True)  # °C
    bme280_humidity = Column(Float, nullable=True)     # %
    bme280_pressure = Column(Float, nullable=True)     # hPa

    # Sensor 2: BH1750 Ambient Light Sensor
    bh1750_illuminance = Column(Float, nullable=True)   # Lux

    # Sensor 3: YL-83 Raindrop Sensor
    yl83_rain_detected = Column(Boolean, nullable=True) # True / False
    yl83_rain_raw = Column(Float, nullable=True)        # ADC reading
    yl83_rain_status = Column(String(50), nullable=True)# No Rain / Light Rain / Heavy Rain

    # Sensor 4: Capacitive Soil Moisture Sensor v1.2
    soil_moisture_percent = Column(Float, nullable=True)# % when calibrated
    soil_moisture_raw = Column(Float, nullable=True)    # ADC reading
    soil_condition = Column(String(50), nullable=True)  # Dry / Moderate / Wet

    # Sensor 5: DS18B20 Waterproof Temperature Probe
    ds18b20_temperature = Column(Float, nullable=True) # °C probe temperature

    # Sensor 6: Analog pH Sensor Kit (E-201-C + pH-4502C)
    ph_value = Column(Float, nullable=True)             # 0.0 - 14.0 pH
    ph_status = Column(String(50), nullable=True)        # Acidic / Neutral / Alkaline / Uncalibrated
    ph_calibration_status = Column(String(50), nullable=True) # Calibrated / Calibration Required

    # Sensor 7: Analog TDS Sensor Kit
    tds_ppm = Column(Float, nullable=True)              # ppm
    tds_status = Column(String(50), nullable=True)       # Good / Moderate / High / Uncalibrated
    tds_calibration_status = Column(String(50), nullable=True) # Calibrated / Calibration Required

    # Sensor 8: Analog Turbidity Sensor Kit
    turbidity_raw = Column(Float, nullable=True)        # ADC reading
    turbidity_ntu = Column(Float, nullable=True)        # NTU when calibrated
    water_clarity_status = Column(String(50), nullable=True) # Clear / Slightly Turbid / Highly Turbid / Uncalibrated

    # Physical Status & LED Beacon
    led_status = Column(String(20), default="GREEN")    # GREEN / YELLOW / RED

    # Legacy & Aliased fields for backward compatibility
    temperature = Column(Float, nullable=True)
    humidity = Column(Float, nullable=True)
    pressure = Column(Float, nullable=True)
    air_quality_pm25 = Column(Float, nullable=True)
    air_quality_pm10 = Column(Float, nullable=True)
    soil_moisture = Column(Float, nullable=True)
    rainfall_rate = Column(Float, nullable=True)

    timestamp = Column(DateTime(timezone=True), default=datetime.datetime.utcnow, index=True)

    # Relationships
    sensor = relationship("SensorDevice", back_populates="readings")

