# ClimaXTwin Backend Service

FastAPI REST API application powering the ClimaXTwin Environmental Monitoring & Climate Digital Twin Platform.

## Features
- **Authentication**: JWT auth, bcrypt password hashing, and role checks.
- **Climate Data Pipeline**: Sensor readings, OpenWeather, NASA POWER integration.
- **Verification Engine**: Telemetry validation audit engine (`VALID`, `INVALID`, `SUSPICIOUS`, `MISSING`).
- **AI Chatbot**: OpenAI ChatGPT responses grounded in current climate telemetry.
- **Notifications**: Alert dispatcher and FCM integration structure.
- **Digital Twin API**: Spatial and temporal microclimate state endpoints.

## Running Locally
```bash
pip install -r requirements.txt
# Copy .env.example to .env and set OPENAI_API_KEY.
# Leave DATABASE_URL unset to use the local SQLite database.
uvicorn app.main:app --reload --port 8000
```
Swagger UI: `http://localhost:8000/docs`
API health: `http://localhost:8000/health`
