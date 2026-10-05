import datetime
from sqlalchemy import Column, String, Float, DateTime, ForeignKey
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
import uuid
from app.database.database import Base

class SensorDevice(Base):
    __tablename__ = "sensor_devices"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    location_id = Column(UUID(as_uuid=True), ForeignKey("locations.id", ondelete="SET NULL"), nullable=True)
    device_code = Column(String(100), unique=True, nullable=False, index=True)
    device_type = Column(String(100), nullable=False)  # e.g., 'climate_esp32', 'aqi_esp32'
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
