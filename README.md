# ClimaXTwin — Climate Digital Twin & Environmental Monitoring Platform

ClimaXTwin is an end-to-end, competition-ready Environmental Monitoring and Climate Digital Twin platform. It bridges real-time IoT sensor telemetry, satellite climate observations, predictive machine learning models, 3D interactive digital twin visual representations, and mobile Android access via Capacitor.

---

## 🌟 Main Features

- **Command Center & Real-Time Telemetry**: Live environmental monitoring of surface temperature, humidity, soil moisture, precipitation, air quality (AQI), and gas levels.
- **3D Interactive Digital Twin**: Real-time 3D Earth, satellite orbit, and spatial/temporal visualization powered by Three.js and React Three Fiber.
- **Predictive Machine Learning**: Anomaly detection and forecasting algorithms predicting climate deviations and environmental risk indicators.
- **External Climate Integration**: Automated data fetching from **NASA POWER API** and **OpenWeather API**.
- **ISRO Earth Observation & Historical Climate**: Automated multi-mission telemetry ingestion from **MOSDAC** (INSAT-3DR/3D/3DS), **BHOONIDHI** (Resourcesat), **VEDAS** (AWiFS NDVI, SWDI drought), and **Bhuvan** (Disaster NDEM radar flood extents) across 7 critical Indian study regions with automated PDF research report generation.
- **AI Climate Orb**: Conversational assistant powered by **OpenAI ChatGPT** with current climate telemetry context.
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
| Managed Postgres |              | ML Prediction     |              | OpenAI ChatGPT |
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
- **AI & Integrations**: OpenAI ChatGPT API, OpenWeather REST API, NASA POWER Temporal Daily API.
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
│   │   ├── integrations/   # OpenAI, OpenWeather, NASA POWER, and Firebase clients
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

Create `backend/.env` from `backend/.env.example` for local FastAPI development, or create a root `.env` from `.env.example` for Docker Compose. Set secrets in your hosting provider for deployment. **Never commit secret keys or credentials.**

### Backend `.env.example` Template
```env
# Server Configuration
PORT=8000
HOST=0.0.0.0
ENV=development
CORS_ORIGINS=*

# Local JWT secret
JWT_SECRET=replace-this-local-development-secret

# Server-side AI (never put this key in a VITE_ variable)
OPENAI_API_KEY=your_openai_api_key_here
OPENAI_MODEL=gpt-4o-mini
# Leave DATABASE_URL unset to use local SQLite.
```

### Frontend Supabase Build Variables
```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key_here
```

For GitHub Actions, configure `SUPABASE_URL` and `SUPABASE_ANON_KEY` as repository **Variables**. These values are public in the browser bundle; never use the service-role key here.

---

## 💻 Local Development Setup

### 1. Run Backend Locally
```bash
# Navigate to backend
cd backend

# Copy backend/.env.example to backend/.env and set OPENAI_API_KEY.
# Leave DATABASE_URL unset to use the local SQLite database.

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

## GitHub Pages + Supabase Deployment

1. In GitHub, open **Settings → Pages** and select **GitHub Actions** as the build source.
2. Under **Settings → Secrets and variables → Actions → Variables**, add `SUPABASE_URL` and `SUPABASE_ANON_KEY` for the existing Supabase project.
3. Add repository **Secrets** `SUPABASE_ACCESS_TOKEN` (a Supabase personal access token), `SUPABASE_PROJECT_REF` (the project reference), and `OPENAI_API_KEY`. Optional Edge Function secrets are `OPENWEATHER_API_KEY`, `SENSOR_INGEST_TOKEN`, `MOSDAC_USERNAME`, `MOSDAC_PASSWORD`, `BHOONIDHI_CLIENT_ID`, and `BHOONIDHI_API_KEY`.
4. In Supabase **Authentication → URL Configuration**, set the Site URL and allowed redirect URL to the GitHub Pages site (`https://<owner>.github.io/<repository>/`). Keep email confirmation enabled before launch so unverified signups cannot claim legacy profiles.
5. Push to `main`. The Pages workflow builds and publishes the frontend. Changes under `supabase/` deploy the Edge Function and run its health check.

The service-role key is provided to Edge Functions by Supabase and is never bundled into the frontend. The workflow does not modify or recreate database tables.

### Edge Function Migration Coverage

The current Edge Function implements Supabase Auth, health checks, sensor and climate APIs, verification, NASA POWER reads/ingestion, weather, digital-twin summaries, statistical forecasts, chatbot/history, notifications, agronomy advisories, plot/history reads, CSV/JSON agriculture imports/exports, SoilGrids, and ISRO catalogue/observation/disaster/file reads. Remaining work includes live ISRO ingestion, ISRO PDF generation/download, PDF agriculture imports, and user administration. The forecast is a statistical Edge Function estimate, not the existing Python ML model; notification dismissal is currently runtime-only. The local FastAPI backend remains for development/tests, but GitHub Pages cannot run Python.

Existing custom-password accounts are not automatically imported into Supabase Auth. Their database rows remain untouched, but users may need to reset their password or register through Supabase Auth. Confirm account migration policy before switching existing users to the new auth flow.

---

## 📄 License
This project is released under the MIT License.

