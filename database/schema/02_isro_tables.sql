-- ClimaXTwin ISRO Earth Observation & Climate Datasets Schema
-- Target database: Supabase PostgreSQL (PostgreSQL 13+)
-- Instructions: Run this SQL script against your Supabase database in the SQL Editor.

-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. ISRO Dataset Catalogue
CREATE TABLE IF NOT EXISTS public.isro_dataset_catalogue (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    dataset_id VARCHAR(100) UNIQUE NOT NULL,
    official_name VARCHAR(255) NOT NULL,
    source_portal VARCHAR(50) NOT NULL,
    source_url VARCHAR(500) NOT NULL,
    climate_category VARCHAR(50) NOT NULL,
    satellite_mission VARCHAR(100) NOT NULL,
    sensor_instrument VARCHAR(100) NOT NULL,
    spatial_coverage VARCHAR(200) NOT NULL,
    applicable_regions JSONB NOT NULL,
    temporal_resolution VARCHAR(100) NOT NULL,
    spatial_resolution VARCHAR(100) NOT NULL,
    available_start_date VARCHAR(50) NOT NULL,
    available_end_date VARCHAR(50) NOT NULL,
    file_format VARCHAR(50) NOT NULL,
    download_method VARCHAR(150) NOT NULL,
    access_status VARCHAR(100) NOT NULL,
    licence VARCHAR(255) NOT NULL,
    attribution VARCHAR(300) NOT NULL,
    is_automated_download BOOLEAN DEFAULT FALSE NOT NULL,
    total_granules_cataloged INTEGER DEFAULT 0 NOT NULL,
    last_sync_timestamp TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_isro_cat_portal ON public.isro_dataset_catalogue(source_portal);
CREATE INDEX IF NOT EXISTS idx_isro_cat_category ON public.isro_dataset_catalogue(climate_category);
CREATE INDEX IF NOT EXISTS idx_isro_cat_satellite ON public.isro_dataset_catalogue(satellite_mission);
CREATE INDEX IF NOT EXISTS idx_isro_cat_format ON public.isro_dataset_catalogue(file_format);

-- 2. ISRO Observations
CREATE TABLE IF NOT EXISTS public.isro_observations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    region_name VARCHAR(100) NOT NULL,
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    observation_date DATE NOT NULL,
    observation_time VARCHAR(20),
    climate_category VARCHAR(50) NOT NULL,
    parameter_name VARCHAR(80) NOT NULL,
    parameter_display_label VARCHAR(120) NOT NULL,
    value DOUBLE PRECISION,
    unit VARCHAR(30) NOT NULL,
    satellite VARCHAR(50) NOT NULL,
    sensor VARCHAR(50) NOT NULL,
    dataset_id VARCHAR(100) NOT NULL,
    granule_identifier VARCHAR(200),
    provenance_url VARCHAR(500) NOT NULL,
    data_quality_flag VARCHAR(50) DEFAULT 'VALID_SATELLITE_RETRIEVAL' NOT NULL,
    is_satellite_estimate BOOLEAN DEFAULT TRUE NOT NULL,
    notes TEXT,
    retrieval_timestamp TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT uix_isro_obs_region_date_param_dataset UNIQUE (region_name, observation_date, parameter_name, dataset_id)
);

CREATE INDEX IF NOT EXISTS idx_isro_obs_region ON public.isro_observations(region_name);
CREATE INDEX IF NOT EXISTS idx_isro_obs_date ON public.isro_observations(observation_date);
CREATE INDEX IF NOT EXISTS idx_isro_obs_coords ON public.isro_observations(latitude, longitude);
CREATE INDEX IF NOT EXISTS idx_isro_obs_category ON public.isro_observations(climate_category);
CREATE INDEX IF NOT EXISTS idx_isro_obs_param ON public.isro_observations(parameter_name);

-- 3. ISRO Disaster Events
CREATE TABLE IF NOT EXISTS public.isro_disaster_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    event_id VARCHAR(100) UNIQUE NOT NULL,
    event_type VARCHAR(50) NOT NULL,
    event_name VARCHAR(200) NOT NULL,
    affected_regions JSONB NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    peak_intensity VARCHAR(150) NOT NULL,
    satellite_missions_used JSONB NOT NULL,
    official_report_title VARCHAR(300) NOT NULL,
    official_source_url VARCHAR(500) NOT NULL,
    summary_findings TEXT NOT NULL,
    simulation_vs_observation_note TEXT NOT NULL,
    flood_inundated_area_sqkm DOUBLE PRECISION,
    max_sustained_wind_kmh DOUBLE PRECISION,
    is_historical_verified BOOLEAN DEFAULT TRUE NOT NULL,
    metadata_json JSONB,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_isro_disaster_type ON public.isro_disaster_events(event_type);
CREATE INDEX IF NOT EXISTS idx_isro_disaster_dates ON public.isro_disaster_events(start_date, end_date);

-- 4. ISRO Storage Files
CREATE TABLE IF NOT EXISTS public.isro_storage_files (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    file_id VARCHAR(150) UNIQUE NOT NULL,
    dataset_id VARCHAR(100) NOT NULL,
    granule_identifier VARCHAR(255) NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    storage_path VARCHAR(500) NOT NULL,
    file_size_bytes INTEGER DEFAULT 0 NOT NULL,
    mime_type VARCHAR(100) NOT NULL,
    status VARCHAR(50) DEFAULT 'cataloged_remote' NOT NULL,
    checksum_sha256 VARCHAR(64),
    remote_download_url VARCHAR(500),
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_isro_storage_dataset ON public.isro_storage_files(dataset_id);

-- Enable RLS
ALTER TABLE public.isro_dataset_catalogue ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.isro_observations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.isro_disaster_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.isro_storage_files ENABLE ROW LEVEL SECURITY;
