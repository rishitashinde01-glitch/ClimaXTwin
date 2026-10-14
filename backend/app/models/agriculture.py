import datetime
import uuid
from sqlalchemy import Column, String, Float, Integer, Boolean, DateTime, ForeignKey, Text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from app.database.database import Base


class Farm(Base):
    __tablename__ = "farms"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String(255), nullable=False, default="ClimaXTwin Precision Microclimate Station")
    location_name = Column(String(255), nullable=False, default="Central Environmental Research Zone")
    latitude = Column(Float, nullable=False, default=21.1458)
    longitude = Column(Float, nullable=False, default=79.0882)
    total_area_hectares = Column(Float, default=12.5)
    owner_name = Column(String(100), default="ClimaXTwin Operations Team")
    created_at = Column(DateTime(timezone=True), default=datetime.datetime.utcnow)

    # Relationships
    plots = relationship("Plot", back_populates="farm", cascade="all, delete-orphan")


class Plot(Base):
    __tablename__ = "plots"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    farm_id = Column(UUID(as_uuid=True), ForeignKey("farms.id", ondelete="CASCADE"), nullable=True)
    plot_code = Column(String(50), unique=True, nullable=False, index=True)  # e.g., "PLOT-A", "PLOT-B"
    name = Column(String(100), nullable=False)                               # e.g., "North Sector (Wheat)"
    crop_name = Column(String(100), nullable=False)                          # e.g., "Wheat", "Maize"
    crop_variety = Column(String(100), nullable=True, default="Standard")   # e.g., "HD-2967"
    area_hectares = Column(Float, default=2.5)
    soil_type = Column(String(100), default="Clay Loam")
    irrigation_type = Column(String(100), default="Drip Irrigation")
    current_stage = Column(String(100), default="Vegetative")                # Seedling, Vegetative, Flowering, Maturity
    sowing_date = Column(DateTime(timezone=True), nullable=True)
    expected_harvest_date = Column(DateTime(timezone=True), nullable=True)
    
    # Agronomic Target Thresholds
    target_moisture_min = Column(Float, default=40.0)  # %
    target_moisture_max = Column(Float, default=65.0)  # %
    target_temp_min = Column(Float, default=18.0)      # °C
    target_temp_max = Column(Float, default=32.0)      # °C

    # 3D spatial position on field terrain
    grid_position_x = Column(Float, default=0.0)
    grid_position_z = Column(Float, default=0.0)

    created_at = Column(DateTime(timezone=True), default=datetime.datetime.utcnow)

    # Relationships
    farm = relationship("Farm", back_populates="plots")
    crop_records = relationship("CropRecord", back_populates="plot", cascade="all, delete-orphan")
    soil_tests = relationship("SoilTestRecord", back_populates="plot", cascade="all, delete-orphan")
    irrigation_events = relationship("IrrigationEvent", back_populates="plot", cascade="all, delete-orphan")
    observations = relationship("AgriculturalObservation", back_populates="plot", cascade="all, delete-orphan")


class CropRecord(Base):
    __tablename__ = "crop_records"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    plot_id = Column(UUID(as_uuid=True), ForeignKey("plots.id", ondelete="CASCADE"), nullable=False)
    crop_name = Column(String(100), nullable=False)
    variety = Column(String(100), nullable=True)
    season = Column(String(50), nullable=False, default="Rabi 2026")
    sowing_date = Column(DateTime(timezone=True), nullable=True)
    growth_stage = Column(String(50), default="Vegetative")
    expected_harvest_date = Column(DateTime(timezone=True), nullable=True)
    actual_harvest_date = Column(DateTime(timezone=True), nullable=True)
    target_yield_kg_ha = Column(Float, nullable=True)
    actual_yield_kg_ha = Column(Float, nullable=True)
    status = Column(String(50), default="active")  # active, harvested, planned
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), default=datetime.datetime.utcnow)

    plot = relationship("Plot", back_populates="crop_records")


class SoilTestRecord(Base):
    __tablename__ = "soil_test_records"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    plot_id = Column(UUID(as_uuid=True), ForeignKey("plots.id", ondelete="CASCADE"), nullable=False)
    sample_date = Column(DateTime(timezone=True), default=datetime.datetime.utcnow)
    ph = Column(Float, nullable=False, default=6.8)                     # 0.0 - 14.0
    organic_carbon_percent = Column(Float, nullable=False, default=0.75) # %
    nitrogen_kg_ha = Column(Float, nullable=False, default=245.0)        # Available N kg/ha
    phosphorus_kg_ha = Column(Float, nullable=False, default=22.5)       # Available P kg/ha
    potassium_kg_ha = Column(Float, nullable=False, default=280.0)       # Available K kg/ha
    electrical_conductivity_ds_m = Column(Float, default=0.65)           # dS/m
    soil_texture = Column(String(100), default="Clay Loam")
    laboratory_name = Column(String(200), default="Regional Agronomy & Soil Testing Lab")
    testing_method = Column(String(100), default="Standard Kjeldahl / Olsen / Flame Photometer")
    source = Column(String(100), default="Soil Health Card")             # Soil Health Card, Lab Report PDF, ISRIC SoilGrids, Farmer Log
    document_reference = Column(String(255), nullable=True)
    created_at = Column(DateTime(timezone=True), default=datetime.datetime.utcnow)

    plot = relationship("Plot", back_populates="soil_tests")


class IrrigationEvent(Base):
    __tablename__ = "irrigation_events"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    plot_id = Column(UUID(as_uuid=True), ForeignKey("plots.id", ondelete="CASCADE"), nullable=False)
    timestamp = Column(DateTime(timezone=True), default=datetime.datetime.utcnow, index=True)
    duration_minutes = Column(Float, default=45.0)
    volume_liters = Column(Float, nullable=True)
    water_depth_mm = Column(Float, default=15.0)
    method = Column(String(100), default="Drip Irrigation")  # Drip Irrigation, Micro-Sprinkler, Surface Canal
    reason = Column(String(255), default="Soil moisture dropped below target threshold")
    source = Column(String(100), default="Automated Sensor Trigger")  # Automated Sensor Trigger, Manual Farmer Observation, Simulation
    operator = Column(String(100), default="Precision Agronomy Engine")
    is_simulated = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), default=datetime.datetime.utcnow)

    plot = relationship("Plot", back_populates="irrigation_events")


class AgriculturalObservation(Base):
    __tablename__ = "agricultural_observations"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    plot_id = Column(UUID(as_uuid=True), ForeignKey("plots.id", ondelete="CASCADE"), nullable=False)
    timestamp = Column(DateTime(timezone=True), default=datetime.datetime.utcnow, index=True)
    temperature = Column(Float, nullable=True)     # °C
    humidity = Column(Float, nullable=True)        # %
    soil_moisture = Column(Float, nullable=True)   # %
    rainfall = Column(Float, default=0.0)          # mm
    light_lux = Column(Float, nullable=True)       # lux
    source = Column(String(100), default="ESP32 Live Sensor")  # ESP32 Live Sensor, NASA POWER Daily, Simulation, CSV Import, Farmer Manual
    data_type = Column(String(50), default="measured")         # measured, remotely_sensed, modelled, simulation, farmer_entered
    quality_flag = Column(String(50), default="VERIFIED")      # VERIFIED, CALIBRATED, ESTIMATED, SIMULATED
    created_at = Column(DateTime(timezone=True), default=datetime.datetime.utcnow)

    plot = relationship("Plot", back_populates="observations")


class DataImportJob(Base):
    __tablename__ = "data_import_jobs"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    job_name = Column(String(200), nullable=False)
    file_type = Column(String(50), nullable=False)  # CSV, JSON, PDF, API_SYNC
    filename = Column(String(255), nullable=False)
    source_name = Column(String(100), default="Local File Upload")
    total_rows = Column(Integer, default=0)
    successful_rows = Column(Integer, default=0)
    failed_rows = Column(Integer, default=0)
    validation_errors = Column(Text, nullable=True)  # JSON formatted error list
    status = Column(String(50), default="COMPLETED") # PENDING, COMPLETED, FAILED
    created_at = Column(DateTime(timezone=True), default=datetime.datetime.utcnow)
