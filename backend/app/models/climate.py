import datetime
from sqlalchemy import Column, String, Float, DateTime, ForeignKey
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
import uuid
from app.database.database import Base

class Location(Base):
    __tablename__ = "locations"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=True)
    name = Column(String(255), nullable=False)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    elevation = Column(Float, nullable=True)
    city = Column(String(100), nullable=True)
    country = Column(String(100), nullable=True)
    created_at = Column(DateTime(timezone=True), default=datetime.datetime.utcnow)

    # Relationships
    user = relationship("User", back_populates="locations")
    sensor_devices = relationship("SensorDevice", back_populates="location")
    climate_records = relationship("ClimateRecord", back_populates="location")
    weather_records = relationship("WeatherRecord", back_populates="location")


class ClimateRecord(Base):
    __tablename__ = "climate_records"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    location_id = Column(UUID(as_uuid=True), ForeignKey("locations.id", ondelete="CASCADE"), nullable=False)
    avg_temperature = Column(Float, nullable=True)
    min_temperature = Column(Float, nullable=True)
    max_temperature = Column(Float, nullable=True)
    humidity = Column(Float, nullable=True)
    pressure = Column(Float, nullable=True)
    precipitation = Column(Float, nullable=True)
    aqi = Column(Float, nullable=True)
    pm25 = Column(Float, nullable=True)
    pm10 = Column(Float, nullable=True)
    soil_moisture = Column(Float, nullable=True)
    timestamp = Column(DateTime(timezone=True), default=datetime.datetime.utcnow, index=True)

    # Relationships
    location = relationship("Location", back_populates="climate_records")
    predictions = relationship("Prediction", back_populates="climate_record")
    anomalies = relationship("Anomaly", back_populates="climate_record")
    verification_records = relationship("VerificationRecord", back_populates="climate_record")
