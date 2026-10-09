-- Safe Additive Schema Update for NASA POWER Daily Observations Table
-- Target database: Supabase PostgreSQL (PostgreSQL 13+)
-- Instructions: Run this SQL script against your Supabase database in the SQL Editor.

CREATE TABLE IF NOT EXISTS public.nasa_observations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    community VARCHAR(10) NOT NULL DEFAULT 'AG',
    observation_date DATE NOT NULL,
    parameter VARCHAR(50) NOT NULL,
    value DOUBLE PRECISION,
    unit VARCHAR(20) NOT NULL,
    source VARCHAR(50) NOT NULL DEFAULT 'NASA_POWER_DAILY',
    retrieval_timestamp TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP NOT NULL,
    raw_payload JSONB,
    CONSTRAINT uix_nasa_obs_lat_lon_date_param_community UNIQUE (latitude, longitude, observation_date, parameter, community)
);

-- Indexes for spatial, temporal, and metric filtering
CREATE INDEX IF NOT EXISTS idx_nasa_obs_coords ON public.nasa_observations(latitude, longitude);
CREATE INDEX IF NOT EXISTS idx_nasa_obs_date ON public.nasa_observations(observation_date);
CREATE INDEX IF NOT EXISTS idx_nasa_obs_param ON public.nasa_observations(parameter);
CREATE INDEX IF NOT EXISTS idx_nasa_obs_community ON public.nasa_observations(community);

-- Enable Supabase Row Level Security (RLS)
ALTER TABLE public.nasa_observations ENABLE ROW LEVEL SECURITY;
