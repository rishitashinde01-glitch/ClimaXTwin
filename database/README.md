# ClimaXTwin Database Service (Supabase PostgreSQL)

This directory contains the database schema, seeds, and migrations for ClimaXTwin.

## Database Platform
- **Database Engine**: PostgreSQL 15+ hosted on Supabase (with fallback to SQLite for local development).
- **Authentication**: JWT / Native Supabase Auth integration.
- **ORM**: SQLAlchemy ORM for FastAPI backend query builder.
- **Table Initialization**: Automated via `Base.metadata.create_all(bind=engine)` on FastAPI startup.

## Production Supabase Schema Files
Run the following SQL scripts in your Supabase SQL Editor in numerical order:
1. `database/schema/database_schema.sql` - Core users, locations, sensors, telemetry, climate, alerts, chat, and predictions.
2. `database/schema/01_nasa_observations.sql` - NASA POWER historical daily observations table with compound unique constraints and RLS.
3. `database/schema/02_isro_tables.sql` - ISRO dataset catalogue, satellite observations, disaster events, and file registry.
4. `database/schema/03_agriculture_tables.sql` - Precision agriculture, plots, crop phenology, soil test records, irrigation events, and data import jobs.

