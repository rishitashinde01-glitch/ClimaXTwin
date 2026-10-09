import datetime
import uuid
from sqlalchemy import Column, String, Float, Date, DateTime, JSON, UniqueConstraint, UUID
from app.database.database import Base

class NasaObservation(Base):
    """SQLAlchemy model for normalized NASA POWER daily meteorological and agricultural observations."""
    __tablename__ = "nasa_observations"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    latitude = Column(Float, nullable=False, index=True)
    longitude = Column(Float, nullable=False, index=True)
    community = Column(String(10), nullable=False, default="AG", index=True)
    observation_date = Column(Date, nullable=False, index=True)
    parameter = Column(String(50), nullable=False, index=True)
    value = Column(Float, nullable=True)  # Sentinel values (-999.0) converted to None
    unit = Column(String(20), nullable=False)
    source = Column(String(50), nullable=False, default="NASA_POWER_DAILY")
    retrieval_timestamp = Column(DateTime(timezone=True), default=datetime.datetime.utcnow, nullable=False)
    raw_payload = Column(JSON, nullable=True)

    __table_args__ = (
        UniqueConstraint(
            "latitude", "longitude", "observation_date", "parameter", "community",
            name="uix_nasa_obs_lat_lon_date_param_community"
        ),
    )
