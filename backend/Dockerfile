FROM python:3.11-slim

WORKDIR /app

# Install system dependencies needed for compilation (e.g. psycopg2)
RUN apt-get update && apt-get install -y --no-install-recommends \
    gcc \
    libpq-dev \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Copy requirements first for Docker layer caching
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy backend application files
COPY . .

# Expose default port
EXPOSE 8000

# Health check reading PORT from environment variable (default 8000)
HEALTHCHECK --interval=15s --timeout=5s --start-period=5s --retries=3 \
  CMD sh -c "curl -f http://localhost:\${PORT:-8000}/health || exit 1"

# Launch production server reading PORT from environment variable (default 8000)
CMD exec uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000}

