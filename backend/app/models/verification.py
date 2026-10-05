import datetime
from sqlalchemy import Column, String, DateTime, ForeignKey
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import relationship
import uuid
from app.database.database import Base

class VerificationRecord(Base):
    __tablename__ = "verification_records"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    climate_record_id = Column(UUID(as_uuid=True), ForeignKey("climate_records.id", ondelete="CASCADE"), nullable=False)
    # Verification Status: 'VALID', 'INVALID', 'SUSPICIOUS', 'MISSING'
    status = Column(String(50), nullable=False, default="VALID")
    checked_rules = Column(JSONB, nullable=True)  # JSON array of rule names applied
    notes = Column(String(500), nullable=True)
    verified_at = Column(DateTime(timezone=True), default=datetime.datetime.utcnow, index=True)

    # Relationships
    climate_record = relationship("ClimateRecord", back_populates="verification_records")
