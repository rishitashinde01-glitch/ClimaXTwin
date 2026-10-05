# ClimaXTwin - API Architecture Documentation

## REST API Specifications

The ClimaXTwin backend exposes clean RESTful API endpoints via FastAPI. All endpoints return standardized JSON responses.

### Base URL
`http://localhost:8000/api`

### Core API Route Summary

| Module | Method | Endpoint | Description |
|---|---|---|---|
| **Auth** | POST | `/api/auth/register` | Register a new user |
| **Auth** | POST | `/api/auth/login` | Authenticate user & return JWT |
| **Auth** | GET | `/api/auth/me` | Fetch active user profile |
| **Climate** | GET | `/api/climate/current` | Retrieve current climate metrics |
| **Climate** | GET | `/api/climate/history` | Historical climate records |
| **Climate** | GET | `/api/climate/summary` | Climate analytics summary |
| **Weather** | GET | `/api/weather/current` | OpenWeather real-time metrics |
| **Weather** | GET | `/api/weather/forecast` | Weather forecast data |
| **Sensors** | POST | `/api/sensors/data` | Ingest sensor telemetry payload |
| **Sensors** | GET | `/api/sensors` | List active sensor devices |
| **Sensors** | GET | `/api/sensors/latest` | Get latest telemetry per sensor |
| **Predictions** | GET | `/api/predictions` | Retrieve prediction records |
| **Predictions** | POST | `/api/predictions/run` | Trigger ML prediction job |
| **Verification** | POST | `/api/verification/check` | Validate sensor reading |
| **Verification** | GET | `/api/verification/status` | Verification audit status |
| **Chatbot** | POST | `/api/chatbot/message` | Send prompt to Gemini AI chatbot |
| **Chatbot** | GET | `/api/chatbot/history` | User chat conversation history |
| **Notifications**| GET | `/api/notifications` | Fetch user alerts & notifications |
| **Notifications**| POST | `/api/notifications/create`| Create new alert trigger |
| **Notifications**| PATCH | `/api/notifications/{id}/read` | Mark alert as read |
| **Digital Twin** | GET | `/api/digital-twin/state` | Current 3D digital twin state |
| **Digital Twin** | GET | `/api/digital-twin/history` | Digital twin state history |
