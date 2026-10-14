# ClimaXTwin — Climate Digital Twin & Environmental Monitoring Platform

ClimaXTwin is an end-to-end, competition-ready Environmental Monitoring and Climate Digital Twin platform. It bridges real-time IoT sensor telemetry, satellite climate observations, predictive machine learning models, 3D interactive digital twin visual representations, and mobile Android access via Capacitor.

---

## 🌟 Main Features

- **Command Center & Real-Time Telemetry**: Live environmental monitoring of surface temperature, humidity, soil moisture, precipitation, air quality (AQI), and gas levels.
- **3D Interactive Digital Twin**: Real-time 3D Earth, satellite orbit, and spatial/temporal visualization powered by Three.js and React Three Fiber.
- **Predictive Machine Learning**: Anomaly detection and forecasting algorithms predicting climate deviations and environmental risk indicators.
- **External Climate Integration**: Automated data fetching from **NASA POWER API** and **OpenWeather API**.
- **ISRO Earth Observation & Historical Climate**: Automated multi-mission telemetry ingestion from **MOSDAC** (INSAT-3DR/3D/3DS), **BHOONIDHI** (Resourcesat), **VEDAS** (AWiFS NDVI, SWDI drought), and **Bhuvan** (Disaster NDEM radar flood extents) across 7 critical Indian study regions with automated PDF research report generation.
- **AI Climate Orb**: Intelligent conversational agent powered by **Google Gemini API** with real-time database context awareness.
- **Hardware & IoT Ingestion**: MQTT broker integration (HiveMQ/Mosquitto) and ESP32 microcontroller telemetry endpoints with hardware offline detection.
- **Audit & Verification Engine**: Pre-ingestion validation pipeline checking for out-of-range sensor readings, sudden spikes, and cross-source discrepancies.
- **Database & Authentication**: PostgreSQL architecture (Supabase / Managed Postgres) with JWT authentication and local SQLite fallback for dev mode.
- **Cross-Platform Android App**: Native Android mobile build powered by **Capacitor 5** with signed release APK compilation and mobile server connection indicator.

---

## 🏗️ Architecture & Technology Stack

```
                                  +-----------------------+
                                  | ESP32 / IoT Sensors   |
                                  +-----------+-----------+
                                              | (MQTT / REST)
                                              v
+------------------+              +-----------+-----------+              +------------------+
| NASA POWER API   |------------->|  FastAPI  Backend     |<-------------| OpenWeather API  |
+------------------+              |  (Python 3.11)        |              +------------------+
                                  +---+---+---+---+---+---+
                                      |   |   |   |   |
               +----------------------+   |   |   |   +----------------------+
               |                          |   |   |                          |
               v                          v   |   v                          v
+--------------+---+              +-------+---+---+---+              +-------+-------+
| Managed Postgres |              | ML Prediction     |              | Google Gemini |
| (Supabase / DB)  |              | Anomaly Engine    |              | AI Chatbot    |
+------------------+              +-------------------+              +---------------+
       ^                                  ^                                  ^
       |                                  |                                  |
       +------------------------------+   |   +------------------------------+
                                      |   |   |
                                  +---+---+---+---+
                                  | React + Vite  |
                                  | & Capacitor   |
                                  +-------+-------+
                                          |
                                          v
                              +-----------------------+
                              | Production Android    |
                              | ClimaXTwin APK        |
                              +-----------------------+
```

### Stack Breakdown

- **Frontend**: React 18, Vite, JavaScript, Tailwind CSS, Three.js / React Three Fiber, Recharts, Lucide Icons, Capacitor 5.
- **Backend**: Python 3.11+, FastAPI, Uvicorn, Pydantic v2, SQLAlchemy ORM, PyJWT, Passlib, Requests, HTTPX.
- **Database**: PostgreSQL (Supabase / Managed Postgres via `DATABASE_URL`), SQLAlchemy ORM, with local SQLite fallback (`local_climatetwin.db`).
- **Machine Learning**: Python, pandas, numpy, scikit-learn.
- **IoT & Sensors**: ESP32 C++ firmware scripts, MQTT Broker (HiveMQ / Mosquitto), Paho MQTT.
- **AI & Integrations**: Google Gemini API (`google-generativeai`), OpenWeather REST API, NASA POWER Temporal Daily API.
- **Containerization & CI/CD**: Docker, Docker Compose, GitHub Actions.

---

## 📁 Repository Directory Structure

```
climatetwinX/
├── backend/
│   ├── app/
│   │   ├── api/            # FastAPI REST endpoints (auth, climate, sensors, predictions, chatbot, verification)
│   │   ├── core/           # Configuration management (Pydantic BaseSettings, CORS, ENV)
│   │   ├── database/       # SQLAlchemy connection manager, table initialization, and seeding
│   │   ├── integrations/   # OpenWeather, NASA POWER, Gemini AI, and Firebase clients
│   │   ├── ml/             # Climate prediction & anomaly detection models
│   │   ├── models/         # SQLAlchemy database ORM models
│   │   ├── schemas/        # Pydantic request/response validation schemas
│   │   └── services/       # Core business logic services
│   ├── Dockerfile          # Production Docker image configuration for FastAPI
│   └── requirements.txt    # Python backend package dependencies
├── frontend/
│   ├── android/            # Capacitor Android native project & Gradle build files
│   ├── dist/               # Vite production web bundle & Android APK output
│   │   └── android/        # ClimaXTwin-production.apk
│   ├── src/
│   │   ├── components/     # UI components (3D Space/Earth, ServerStatusBadge, Charts)
│   │   ├── context/        # Auth Context provider
│   │   ├── layouts/        # Responsive MainLayout and Navbar
│   │   ├── pages/          # 9 primary view modules (Command Center, Telemetry, Predictions, etc.)
│   │   ├── routes/         # App routing & protected route wrappers
│   │   └── services/       # Axios API client, authentication, and feature services
│   ├── capacitor.config.json # Capacitor configuration
│   ├── .env.production     # Production frontend environment configuration
│   └── vite.config.js      # Vite bundler configuration
├── iot/                    # ESP32 C++ firmware sketches & MQTT subscriber scripts
├── ml/                     # ML training notebooks, datasets, and pipeline code
├── database/               # PostgreSQL schemas and SQL migration scripts
├── .github/
│   └── workflows/
│       └── deploy.yml      # GitHub Actions CI/CD workflow
├── docker-compose.yml      # Docker Compose orchestration
├── .env.example            # Environment configuration template (Placeholders only)
└── README.md               # Primary project documentation
```

---

## 🔐 Environment Variables

Create a `.env` file in the root directory (or set environment variables on your cloud provider). **Never commit secret keys or credentials.**

### Backend `.env.example` Template
```env
# Server Configuration
PORT=8000
HOST=0.0.0.0
ENV=production
CORS_ORIGINS=https://your-frontend-domain.com,capacitor://localhost,http://localhost

# Database Configuration (PostgreSQL / Supabase)
DATABASE_URL=postgresql://postgres.your-project-id:your-password@aws-0-region.pooler.supabase.com:6543/postgres
SUPABASE_URL=https://your-supabase-project.supabase.co
SUPABASE_ANON_KEY=your_supabase_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key_here

# Security & JWT Auth
JWT_SECRET=your_jwt_secret_key_here

# External APIs
GEMINI_API_KEY=your_gemini_api_key_here
OPENWEATHER_API_KEY=your_openweather_api_key_here
NASA_POWER_BASE_URL=https://power.larc.nasa.gov/api/temporal/daily/point

# IoT / MQTT
MQTT_BROKER=broker.hivemq.com
MQTT_PORT=1883
SENSOR_MODE=simulation
```

### Frontend `.env.production` Template
```env
VITE_API_BASE_URL=https://climaxtwin-backend-8w3v.onrender.com/api
VITE_SENSOR_POLL_INTERVAL=5000
```

---

## 💻 Local Development Setup

### 1. Run Backend Locally
```bash
# Navigate to backend
cd backend

# Install Python dependencies
pip install -r requirements.txt

# Launch FastAPI development server
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```
- Interactive API Docs: `http://localhost:8000/docs`
- Health Check: `http://localhost:8000/health`

### 2. Run Frontend Locally
```bash
# Navigate to frontend
cd frontend

# Install Node dependencies
npm install

# Start Vite dev server
npm run dev
```
- Open `http://localhost:5173` in your browser.

---

## 📱 Building the Android APK

To package the signed production Android APK:

```bash
# 1. Build the Vite production web bundle
cd frontend
npm run build

# 2. Sync web assets into the Android native project
npx cap sync android

# 3. Signed APK output location
# frontend/dist/android/ClimaXTwin-production.apk
```

---

## ☁️ Production Cloud Deployment

### Docker Deployment (Render / Railway / Fly.io / GCP Cloud Run)
The backend includes a production [Dockerfile](file:///backend/Dockerfile) with health checks:

```bash
# Build Docker image
docker build -t climaxiwin-backend ./backend

# Run container
docker run -p 8000:8000 --env-file .env climaxiwin-backend
```

### Render Deployment Steps
1. Push repository to GitHub.
2. Create a new **Web Service** on [Render.com](https://render.com) connected to your repository.
3. Select **Docker** environment.
4. Add environment variables (`DATABASE_URL`, `JWT_SECRET`, `GEMINI_API_KEY`, `OPENWEATHER_API_KEY`, `CORS_ORIGINS`).
5. Deploy. The backend will serve on HTTPS with continuous health check monitoring at `/health`.

---

## 📄 License
This project is released under the MIT License.

