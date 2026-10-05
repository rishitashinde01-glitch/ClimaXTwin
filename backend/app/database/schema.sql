-- Supabase PostgreSQL Database Schema for ClimaXTwin Digital Twin

-- Enable UUID Extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. SENSOR NODES TABLE (IoT / Digital Twin Spatial Data)
CREATE TABLE IF NOT EXISTS public.sensor_nodes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    node_code VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    altitude DOUBLE PRECISION DEFAULT 0.0,
    status VARCHAR(20) DEFAULT 'ACTIVE', -- ACTIVE, INACTIVE, MAINTENANCE
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. CLIMATE LOGS TABLE (Environmental Telemetry)
CREATE TABLE IF NOT EXISTS public.climate_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    node_id UUID REFERENCES public.sensor_nodes(id) ON DELETE SET NULL,
    temperature DOUBLE PRECISION NOT NULL,
    humidity DOUBLE PRECISION NOT NULL,
    aqi DOUBLE PRECISION NOT NULL,
    soil_moisture DOUBLE PRECISION NOT NULL,
    rainfall DOUBLE PRECISION DEFAULT 0.0,
    recorded_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. PREDICTIONS TABLE (AI ML Model Outputs)
CREATE TABLE IF NOT EXISTS public.predictions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    predicted_temperature DOUBLE PRECISION,
    predicted_aqi DOUBLE PRECISION,
    predicted_rainfall DOUBLE PRECISION,
    anomaly_probability DOUBLE PRECISION,
    horizon_hours INT DEFAULT 24,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. ALERTS TABLE (Environmental Anomaly Warnings)
CREATE TABLE IF NOT EXISTS public.alerts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    alert_type VARCHAR(50) NOT NULL, -- HIGH_TEMP, POOR_AQI, DROUGHT_RISK, FLOOD_RISK
    severity VARCHAR(20) NOT NULL, -- LOW, MEDIUM, HIGH, CRITICAL
    message TEXT NOT NULL,
    is_resolved BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. AUDIT VERIFICATIONS TABLE (Data Verification & Security)
CREATE TABLE IF NOT EXISTS public.audit_verifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    data_hash VARCHAR(64) NOT NULL,
    source_api VARCHAR(100) NOT NULL, -- NASA_POWER, OPENWEATHER, IOT_SENSOR
    status VARCHAR(20) DEFAULT 'VERIFIED',
    verified_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Row Level Security (RLS) Policies setup
ALTER TABLE public.sensor_nodes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.climate_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.predictions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_verifications ENABLE ROW LEVEL SECURITY;

-- Allow read access to all authenticated and anonymous users for demo
CREATE POLICY "Allow public read access" ON public.sensor_nodes FOR SELECT USING (true);
CREATE POLICY "Allow public read access" ON public.climate_logs FOR SELECT USING (true);
CREATE POLICY "Allow public read access" ON public.predictions FOR SELECT USING (true);
CREATE POLICY "Allow public read access" ON public.alerts FOR SELECT USING (true);
CREATE POLICY "Allow public read access" ON public.audit_verifications FOR SELECT USING (true);
