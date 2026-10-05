# ClimaXTwin Database Service (Supabase PostgreSQL)

This directory contains the database schema, seeds, and migrations for ClimaXTwin.

## Database Platform
- **Database Engine**: PostgreSQL 15+ hosted on Supabase.
- **Authentication**: Native Supabase Auth integration.
- **ORM**: SQLAlchemy ORM for FastAPI backend query builder.
- **Migrations**: Alembic migration manager.

## Execution
Run `database/schema/database_schema.sql` in your Supabase SQL Editor to initialize all tables, foreign keys, indexes, and Row Level Security (RLS) definitions.
