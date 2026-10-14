import datetime
import uuid
from sqlalchemy import Column, String, Float, Integer, Boolean, Date, DateTime, Text, JSON, UniqueConstraint
from sqlalchemy.dialects.postgresql import UUID
from app.database.database import Base

class ISRODatasetCatalogue(Base):
    """
    SQLAlchemy model recording verified ISRO Earth Observation & Climate datasets
    across BHOONIDHI, MOSDAC, VEDAS, and Bhuvan.
    """
    __tablename__ = "isro_dataset_catalogue"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    dataset_id = Column(String(100), unique=True, nullable=False, index=True)
    official_name = Column(String(255), nullable=False)
    source_portal = Column(String(50), nullable=False, index=True)  # MOSDAC | BHOONIDHI | VEDAS | BHUVAN
    source_url = Column(String(500), nullable=False)
    climate_category = Column(String(50), nullable=False, index=True)  # temperature | precipitation | cyclone | flood | vegetation_ndvi | soil_moisture | hydrology_risk
    satellite_mission = Column(String(100), nullable=False, index=True)  # INSAT-3DR | INSAT-3D | INSAT-3DS | Resourcesat-2A | EOS-04 | etc.
    sensor_instrument = Column(String(100), nullable=False)  # Imager | Sounder | AWiFS | LISS-III | SAR | Scatterometer
    spatial_coverage = Column(String(200), nullable=False)
    applicable_regions = Column(JSON, nullable=False)  # List of matching target regions
    temporal_resolution = Column(String(100), nullable=False)
    spatial_resolution = Column(String(100), nullable=False)
    available_start_date = Column(String(50), nullable=False)
    available_end_date = Column(String(50), nullable=False)
    file_format = Column(String(50), nullable=False, index=True)  # HDF5 | NetCDF | GeoTIFF | GeoJSON | WMS | PDF | ZIP
    download_method = Column(String(150), nullable=False)
    access_status = Column(String(100), nullable=False, index=True)  # Open Public Catalog | Open Automated Ingestion | Requires MOSDAC Account | Requires Bhoonidhi Approval | OGC Map Service
    licence = Column(String(255), nullable=False)
    attribution = Column(String(300), nullable=False)
    is_automated_download = Column(Boolean, default=False, nullable=False)
    total_granules_cataloged = Column(Integer, default=0, nullable=False)
    last_sync_timestamp = Column(DateTime(timezone=True), default=datetime.datetime.utcnow, nullable=False)
    description = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), default=datetime.datetime.utcnow, nullable=False)
    updated_at = Column(DateTime(timezone=True), default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow, nullable=False)


class ISROObservation(Base):
    """
    Structured observations and satellite-derived historical environmental metrics
    for the 7 target regions.
    """
    __tablename__ = "isro_observations"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    region_name = Column(String(100), nullable=False, index=True)
    latitude = Column(Float, nullable=False, index=True)
    longitude = Column(Float, nullable=False, index=True)
    observation_date = Column(Date, nullable=False, index=True)
    observation_time = Column(String(20), nullable=True)  # e.g. "06:00 UTC" or "DAILY_MEAN"
    climate_category = Column(String(50), nullable=False, index=True)
    parameter_name = Column(String(80), nullable=False, index=True)  # LST_CELSIUS, HEM_RAIN_MM, NDVI_INDEX, etc.
    parameter_display_label = Column(String(120), nullable=False)
    value = Column(Float, nullable=True)  # Sentinel/cloud masked values stored as None
    unit = Column(String(30), nullable=False)
    satellite = Column(String(50), nullable=False)
    sensor = Column(String(50), nullable=False)
    dataset_id = Column(String(100), nullable=False, index=True)
    granule_identifier = Column(String(200), nullable=True)
    provenance_url = Column(String(500), nullable=False)
    data_quality_flag = Column(String(50), nullable=False, default="VALID_SATELLITE_RETRIEVAL")
    is_satellite_estimate = Column(Boolean, default=True, nullable=False)  # Explicitly distinguished from ground stations
    notes = Column(Text, nullable=True)
    retrieval_timestamp = Column(DateTime(timezone=True), default=datetime.datetime.utcnow, nullable=False)

    __table_args__ = (
        UniqueConstraint(
            "region_name", "observation_date", "parameter_name", "dataset_id",
            name="uix_isro_obs_region_date_param_dataset"
        ),
    )


class ISRODisasterEvent(Base):
    """
    Verified historical cyclone observations, tracks, flood inundation events,
    and extreme weather reports across the target regions.
    """
    __tablename__ = "isro_disaster_events"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    event_id = Column(String(100), unique=True, nullable=False, index=True)
    event_type = Column(String(50), nullable=False, index=True)  # cyclone | flood_inundation | flash_flood | cloudburst | drought
    event_name = Column(String(200), nullable=False)
    affected_regions = Column(JSON, nullable=False)  # List of target regions affected
    start_date = Column(Date, nullable=False, index=True)
    end_date = Column(Date, nullable=False, index=True)
    peak_intensity = Column(String(150), nullable=False)
    satellite_missions_used = Column(JSON, nullable=False)
    official_report_title = Column(String(300), nullable=False)
    official_source_url = Column(String(500), nullable=False)
    summary_findings = Column(Text, nullable=False)
    simulation_vs_observation_note = Column(Text, nullable=False)  # Scientific distinction note
    flood_inundated_area_sqkm = Column(Float, nullable=True)
    max_sustained_wind_kmh = Column(Float, nullable=True)
    is_historical_verified = Column(Boolean, default=True, nullable=False)
    metadata_json = Column(JSON, nullable=True)
    created_at = Column(DateTime(timezone=True), default=datetime.datetime.utcnow, nullable=False)


class ISROStorageFile(Base):
    """
    Registry for large Earth Observation files stored on the filesystem
    (HDF5, NetCDF, GeoTIFF, official PDFs) with checksums and provenance.
    """
    __tablename__ = "isro_storage_files"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    file_id = Column(String(150), unique=True, nullable=False, index=True)
    dataset_id = Column(String(100), nullable=False, index=True)
    granule_identifier = Column(String(255), nullable=False)
    file_name = Column(String(255), nullable=False)
    storage_path = Column(String(500), nullable=False)
    file_size_bytes = Column(Integer, default=0, nullable=False)
    mime_type = Column(String(100), nullable=False)
    status = Column(String(50), default="cataloged_remote", nullable=False)  # downloaded | cataloged_remote | awaiting_credentials | error
    checksum_sha256 = Column(String(64), nullable=True)
    remote_download_url = Column(String(500), nullable=True)
    created_at = Column(DateTime(timezone=True), default=datetime.datetime.utcnow, nullable=False)
