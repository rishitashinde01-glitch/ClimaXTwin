-- ClimaXTwin Precision Agriculture, Soil Intelligence & Microclimate Digital Twin Schema
-- Target database: Supabase PostgreSQL (PostgreSQL 13+)
-- Instructions: Run this SQL script against your Supabase database in the SQL Editor.

-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Farms Table
CREATE TABLE IF NOT EXISTS public.farms (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) DEFAULT 'ClimaXTwin Precision Microclimate Station' NOT NULL,
    location_name VARCHAR(255) DEFAULT 'Central Environmental Research Zone' NOT NULL,
    latitude DOUBLE PRECISION DEFAULT 21.1458 NOT NULL,
    longitude DOUBLE PRECISION DEFAULT 79.0882 NOT NULL,
    total_area_hectares DOUBLE PRECISION DEFAULT 12.5,
    owner_name VARCHAR(100) DEFAULT 'ClimaXTwin Operations Team',
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 2. Plots Table
CREATE TABLE IF NOT EXISTS public.plots (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    farm_id UUID REFERENCES public.farms(id) ON DELETE CASCADE,
    plot_code VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    crop_name VARCHAR(100) NOT NULL,
    crop_variety VARCHAR(100) DEFAULT 'Standard',
    area_hectares DOUBLE PRECISION DEFAULT 2.5,
    soil_type VARCHAR(100) DEFAULT 'Clay Loam',
    irrigation_type VARCHAR(100) DEFAULT 'Drip Irrigation',
    current_stage VARCHAR(100) DEFAULT 'Vegetative',
    sowing_date TIMESTAMPTZ,
    expected_harvest_date TIMESTAMPTZ,
    target_moisture_min DOUBLE PRECISION DEFAULT 40.0,
    target_moisture_max DOUBLE PRECISION DEFAULT 65.0,
    target_temp_min DOUBLE PRECISION DEFAULT 18.0,
    target_temp_max DOUBLE PRECISION DEFAULT 32.0,
    grid_position_x DOUBLE PRECISION DEFAULT 0.0,
    grid_position_z DOUBLE PRECISION DEFAULT 0.0,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_plots_code ON public.plots(plot_code);
CREATE INDEX IF NOT EXISTS idx_plots_farm_id ON public.plots(farm_id);

-- 3. Crop Records Table
CREATE TABLE IF NOT EXISTS public.crop_records (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    plot_id UUID REFERENCES public.plots(id) ON DELETE CASCADE NOT NULL,
    crop_name VARCHAR(100) NOT NULL,
    variety VARCHAR(100),
    season VARCHAR(50) DEFAULT 'Rabi 2026' NOT NULL,
    sowing_date TIMESTAMPTZ,
    growth_stage VARCHAR(50) DEFAULT 'Vegetative',
    expected_harvest_date TIMESTAMPTZ,
    actual_harvest_date TIMESTAMPTZ,
    target_yield_kg_ha DOUBLE PRECISION,
    actual_yield_kg_ha DOUBLE PRECISION,
    status VARCHAR(50) DEFAULT 'active',
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_crop_records_plot ON public.crop_records(plot_id);

-- 4. Soil Test Records Table
CREATE TABLE IF NOT EXISTS public.soil_test_records (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    plot_id UUID REFERENCES public.plots(id) ON DELETE CASCADE NOT NULL,
    sample_date TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    ph DOUBLE PRECISION DEFAULT 6.8 NOT NULL,
    organic_carbon_percent DOUBLE PRECISION DEFAULT 0.75 NOT NULL,
    nitrogen_kg_ha DOUBLE PRECISION DEFAULT 245.0 NOT NULL,
    phosphorus_kg_ha DOUBLE PRECISION DEFAULT 22.5 NOT NULL,
    potassium_kg_ha DOUBLE PRECISION DEFAULT 280.0 NOT NULL,
    electrical_conductivity_ds_m DOUBLE PRECISION DEFAULT 0.65,
    soil_texture VARCHAR(100) DEFAULT 'Clay Loam',
    laboratory_name VARCHAR(200) DEFAULT 'Regional Agronomy & Soil Testing Lab',
    testing_method VARCHAR(100) DEFAULT 'Standard Kjeldahl / Olsen / Flame Photometer',
    source VARCHAR(100) DEFAULT 'Soil Health Card',
    document_reference VARCHAR(255),
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_soil_tests_plot ON public.soil_test_records(plot_id);
CREATE INDEX IF NOT EXISTS idx_soil_tests_date ON public.soil_test_records(sample_date);

-- 5. Irrigation Events Table
CREATE TABLE IF NOT EXISTS public.irrigation_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    plot_id UUID REFERENCES public.plots(id) ON DELETE CASCADE NOT NULL,
    timestamp TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP NOT NULL,
    duration_minutes DOUBLE PRECISION DEFAULT 45.0,
    volume_liters DOUBLE PRECISION,
    water_depth_mm DOUBLE PRECISION DEFAULT 15.0,
    method VARCHAR(100) DEFAULT 'Drip Irrigation',
    reason VARCHAR(255) DEFAULT 'Soil moisture dropped below target threshold',
    source VARCHAR(100) DEFAULT 'Automated Sensor Trigger',
    operator VARCHAR(100) DEFAULT 'Precision Agronomy Engine',
    is_simulated BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_irrigation_plot ON public.irrigation_events(plot_id);
CREATE INDEX IF NOT EXISTS idx_irrigation_timestamp ON public.irrigation_events(timestamp);

-- 6. Agricultural Observations Table
CREATE TABLE IF NOT EXISTS public.agricultural_observations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    plot_id UUID REFERENCES public.plots(id) ON DELETE CASCADE NOT NULL,
    timestamp TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP NOT NULL,
    temperature DOUBLE PRECISION,
    humidity DOUBLE PRECISION,
    soil_moisture DOUBLE PRECISION,
    rainfall DOUBLE PRECISION DEFAULT 0.0,
    light_lux DOUBLE PRECISION,
    source VARCHAR(100) DEFAULT 'ESP32 Live Sensor',
    data_type VARCHAR(50) DEFAULT 'measured',
    quality_flag VARCHAR(50) DEFAULT 'VERIFIED',
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_agri_obs_plot ON public.agricultural_observations(plot_id);
CREATE INDEX IF NOT EXISTS idx_agri_obs_timestamp ON public.agricultural_observations(timestamp);

-- 7. Data Import Jobs Table
CREATE TABLE IF NOT EXISTS public.data_import_jobs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    job_name VARCHAR(200) NOT NULL,
    file_type VARCHAR(50) NOT NULL,
    filename VARCHAR(255) NOT NULL,
    source_name VARCHAR(100) DEFAULT 'Local File Upload',
    total_rows INTEGER DEFAULT 0,
    successful_rows INTEGER DEFAULT 0,
    failed_rows INTEGER DEFAULT 0,
    validation_errors TEXT,
    status VARCHAR(50) DEFAULT 'COMPLETED',
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_data_import_status ON public.data_import_jobs(status);

-- Enable RLS
ALTER TABLE public.farms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.plots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crop_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.soil_test_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.irrigation_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.agricultural_observations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.data_import_jobs ENABLE ROW LEVEL SECURITY;
