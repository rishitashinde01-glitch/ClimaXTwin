import datetime
from sqlalchemy import Column, String, Float, DateTime, ForeignKey
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import relationship
import uuid
from app.database.database import Base

class WeatherRecord(Base):
    __tablename__ = "weather_records"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    location_id = Column(UUID(as_uuid=True), ForeignKey("locations.id", ondelete="CASCADE"), nullable=False)
    source = Column(String(100), nullable=False)  # 'OpenWeather', 'NASA_POWER'
    temperature = Column(Float, nullable=True)
    humidity = Column(Float, nullable=True)
    pressure = Column(Float, nullable=True)
    description = Column(String(255), nullable=True)
    raw_payload = Column(JSONB, nullable=True)
    fetched_at = Column(DateTime(timezone=True), default=datetime.datetime.utcnow, index=True)

    # Relationships
    location = relationship("Location", back_populates="weather_records")
