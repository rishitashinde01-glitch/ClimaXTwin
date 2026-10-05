import datetime
from sqlalchemy import Column, String, Float, DateTime, ForeignKey
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
import uuid
from app.database.database import Base

class Prediction(Base):
    __tablename__ = "predictions"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    climate_record_id = Column(UUID(as_uuid=True), ForeignKey("climate_records.id", ondelete="CASCADE"), nullable=True)
    metric_name = Column(String(100), nullable=False)  # 'temperature', 'rainfall', 'aqi'
    predicted_value = Column(Float, nullable=False)
    confidence = Column(Float, nullable=True)
    horizon_hours = Column(Float, default=24.0)
    target_timestamp = Column(DateTime(timezone=True), nullable=False)
    created_at = Column(DateTime(timezone=True), default=datetime.datetime.utcnow)

    # Relationships
    climate_record = relationship("ClimateRecord", back_populates="predictions")


class Anomaly(Base):
    __tablename__ = "anomalies"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    climate_record_id = Column(UUID(as_uuid=True), ForeignKey("climate_records.id", ondelete="CASCADE"), nullable=False)
    metric_name = Column(String(100), nullable=False)
    anomaly_score = Column(Float, nullable=False)
    severity = Column(String(50), default="medium")  # 'low', 'medium', 'high', 'critical'
    description = Column(String(550), nullable=True)
    detected_at = Column(DateTime(timezone=True), default=datetime.datetime.utcnow, index=True)

    # Relationships
    climate_record = relationship("ClimateRecord", back_populates="anomalies")
