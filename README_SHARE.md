# ClimaXTwin — Shareable Package & Deployment Guide

> [!WARNING]
> **IMPORTANT CREDENTIALS & SECURITY NOTICE**  
> This archive contains the complete, unbuilt source code, database schemas, IoT firmware, ML pipelines, and Android project for **ClimaXTwin**.  
> **No personal credentials, production database passwords, API keys, or private accounts are included in this archive.**  
> As the recipient, you **MUST** provide your own API keys (e.g., Supabase, Google Gemini, OpenWeather, MOSDAC) in your local `.env` files before running cloud-connected features. Safe configuration templates (`.env.example`) are provided in the root, `backend/`, and `frontend/` folders.

---

## 🌍 1. What ClimaXTwin Does

**ClimaXTwin** is an enterprise-grade Environmental Monitoring, Precision Agriculture, and Climate Digital Twin platform designed to bridge physical hardware telemetry, orbital satellite observations, and predictive machine learning into a unified command center.

Key capabilities include:
1. **Interactive 3D Digital Twin**: Real-time 3D Earth, orbital trajectories, and environmental data layers rendered using Three.js and React Three Fiber.
2. **Comprehensive IoT Telemetry**: Telemetry streaming for 8 environmental parameters (temperature, humidity, atmospheric pressure, ambient light, rainfall, capacitive soil moisture, water temperature, pH, TDS, and turbidity).
3. **NASA POWER Satellite Meteorological Ingestion**: Automated ingestion of daily solar and meteorological parameters from NASA's Langley Research Center for any geographic coordinate on Earth.
4. **ISRO Earth Observation & Climate Integration**: Multi-mission telemetry ingestion, OpenSearch dataset discovery, and automated PDF reporting across SAC-ISRO **MOSDAC** (INSAT-3D/3DR/3DS), NRSC **BHOONIDHI**, SAC **VEDAS**, and NRSC **Bhuvan**.
5. **Precision Agriculture & Agronomy Engine**: Soil Health Card (SHC) analysis, N-P-K nutrient balancing, crop phenology tracking, irrigation advisory, and farm plot management.
6. **Machine Learning Climate Forecasting**: Scikit-learn anomaly detection and multivariate forecasting models predicting microclimate trends and risk indexes.
7. **AI Climate Orb**: Conversational intelligence assistant powered by Google Gemini with live database RAG (Retrieval-Augmented Generation).
8. **Audit & Verification Pipeline**: Pre-ingestion validation preventing dirty sensor data, sudden out-of-range spikes, and cross-source telemetry mismatches.
9. **Cross-Platform Android App**: Native Android mobile build powered by Capacitor 6 with an included pre-compiled release APK.

---

## 🛠️ 2. Technologies Used

### Frontend
- **Framework & Bundler**: React 18 (JSX), Vite 5
- **Styling & UI**: Tailwind CSS, Lucide React Icons, Framer Motion
- **3D Visualization**: Three.js, React Three Fiber (`@react-three/fiber`), React Three Drei (`@react-three/drei`)
- **Mapping & Charts**: Leaflet, React-Leaflet, Recharts
- **Mobile Runtime**: Capacitor 6 (`@capacitor/core`, `@capacitor/android`, `@capacitor/cli`)

### Backend
- **Core Framework**: Python 3.11+, FastAPI, Uvicorn
- **Data Validation & Settings**: Pydantic v2, Pydantic Settings
- **ORM & Database Client**: SQLAlchemy 2.0, psycopg2-binary, Alembic
- **Security & Auth**: PyJWT (`python-jose`), Passlib (bcrypt)
- **HTTP & Clients**: HTTPX, Requests, Supabase-py
- **Reporting & Documents**: ReportLab, PyPDF

### Machine Learning & Data Science
- **Libraries**: scikit-learn, NumPy, Pandas
- **Algorithms**: Isolation Forest anomaly detection, microclimate regression, exponential smoothing

### IoT & Firmware
- **Hardware Target**: ESP32-S3 DevKit (WROOM-1 N16R8) & ESP32 DevKit v1
- **Firmware Language**: C++ / Arduino Framework
- **Sensors**: BME280, BH1750, YL-83 + LM393, Capacitive Soil v1.2, DS18B20, Analog pH (pH-4502C), Analog TDS, Analog Turbidity
- **Communication Protocols**: HTTP REST, MQTT (Paho MQTT, HiveMQ Broker)

### Database
- **Primary Engine**: PostgreSQL 15+ (Hosted on Supabase or any managed PostgreSQL)
- **Development Fallback**: Local SQLite database (`backend/local_climatetwin.db`) automatically created if PostgreSQL is unconfigured.

---

## 📁 3. Project Directory Structure

```text
ClimaXTwin-Shareable/
├── backend/
│   ├── app/
│   │   ├── api/            # FastAPI REST endpoints (auth, climate, sensors, ISRO, agriculture, etc.)
│   │   ├── core/           # Configuration management (Pydantic settings, CORS)
│   │   ├── database/       # SQLAlchemy engine, session provider, and fallback handler
│   │   ├── integrations/   # NASA POWER, ISRO (MOSDAC, Bhoonidhi, Vedas, Bhuvan), Gemini, OpenWeather
│   │   ├── ml/             # ML anomaly detection and predictive models
│   │   ├── models/         # SQLAlchemy ORM database models
│   │   ├── schemas/        # Pydantic request/response schemas
│   │   ├── services/       # Core business logic services
│   │   └── main.py         # FastAPI application entrypoint
│   ├── tests/              # Pytest test suite (auth, NASA, agriculture, sensors, etc.)
│   ├── Dockerfile          # Production Docker configuration for FastAPI
│   ├── requirements.txt    # Python backend package dependencies
│   ├── .env.example        # Backend environment template
│   └── README.md           # Backend specific documentation
├── frontend/
│   ├── android/            # Capacitor Android native project & Gradle build files
│   │   └── app/build/outputs/apk/release/
│   │       └── app-release.apk # Pre-compiled release Android APK for ClimaXTwin
│   ├── public/             # Static public assets (3D space animation frames, logos)
│   ├── src/
│   │   ├── components/     # UI components (3D Earth canvas, telemetry cards, charts)
│   │   ├── context/        # React Context (Auth context, state providers)
│   │   ├── pages/          # Application views (Dashboard, Digital Twin, ISRO, Agriculture, etc.)
│   │   ├── services/       # Axios API client, authentication services, API wrappers
│   │   ├── App.jsx         # Main application component & routes
│   │   └── main.jsx        # Frontend React entrypoint
│   ├── capacitor.config.json # Capacitor mobile configuration
│   ├── package.json        # Frontend package configuration & npm scripts
│   ├── vite.config.js      # Vite bundler configuration
│   ├── tailwind.config.js  # Tailwind CSS styling configuration
│   └── .env.example        # Frontend environment template
├── database/
│   ├── migrations/         # Alembic environment and migration scripts
│   ├── schema/             # Raw SQL schemas for Supabase / PostgreSQL:
│   │   ├── database_schema.sql         # Core tables (users, telemetry, predictions, alerts)
│   │   ├── 01_nasa_observations.sql   # NASA POWER observations table
│   │   ├── 02_isro_tables.sql         # ISRO satellite catalog & observation tables
│   │   └── 03_agriculture_tables.sql   # Precision agriculture & soil health tables
│   ├── seeds/              # Seed scripts for initial demonstration data
│   └── README.md           # Database documentation & execution guide
├── data/
│   ├── agriculture/        # Sample soil health card PDF and crop data CSV
│   └── isro/               # ISRO/MOSDAC download utility templates (mdapi.py, config templates)
├── iot/
│   ├── esp32/              # ESP32 C++ firmware sketches (climate_sensor.ino, air_quality_sensor.ino)
│   │   └── src/            # ESP32 pin definitions and sensor calibration headers (config.h)
│   └── mqtt/               # Python MQTT publisher and subscriber test scripts
├── ml/
│   ├── data/               # Sample climate dataset CSV
│   ├── inference/          # Prediction inference scripts
│   ├── preprocessing/      # Data cleaning and feature engineering pipelines
│   ├── training/           # Anomaly and regression model training scripts
│   └── requirements.txt    # ML dependencies
├── docs/                   # Architectural diagrams, ISRO dataset catalogs, and hardware guides
├── docker-compose.yml      # Multi-container Docker deployment configuration
├── pytest.ini              # Pytest configuration
├── README.md               # Main repository documentation
└── README_SHARE.md         # This recipient setup guide
```

---

## ⚡ 4. Quick Start: Running the Project Locally

### Prerequisites
- **Node.js**: v18.x or v20.x (recommended) & npm
- **Python**: v3.10 or v3.11+
- **Git**: (optional, for version tracking)

### Step 1: Run the Backend (FastAPI)

1. Navigate to the `backend` folder:
   ```bash
   cd backend
   ```
2. Create and activate a Python virtual environment:
   - **Windows (PowerShell)**:
     ```powershell
     python -m venv venv
     .\venv\Scripts\Activate.ps1
     ```
   - **Linux / macOS**:
     ```bash
     python3 -m venv venv
     source venv/bin/activate
     ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Create your local environment configuration:
   ```bash
   cp .env.example .env
   ```
   *(On Windows PowerShell, use `Copy-Item .env.example .env`)*.
5. Launch the backend server:
   ```bash
   uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
   ```
6. Verify backend health:
   - API Status: Open [http://localhost:8000/health](http://localhost:8000/health) in your browser.
   - Interactive Swagger API Docs: Open [http://localhost:8000/docs](http://localhost:8000/docs).

> [!NOTE]
> **Zero-Setup SQLite Mode**: If you do not configure a Supabase PostgreSQL URL immediately, the backend automatically boots using a local SQLite database (`local_climatetwin.db`). All API endpoints, simulated sensors, and local logins will work right away!

### Step 2: Run the Frontend (React + Vite)

1. Open a new terminal and navigate to the `frontend` folder:
   ```bash
   cd frontend
   ```
2. Install npm dependencies:
   ```bash
   npm install
   ```
3. Create your local frontend environment file:
   ```bash
   cp .env.example .env
   ```
   *(Ensure `VITE_API_BASE_URL=http://localhost:8000/api`)*.
4. Start the Vite development server:
   ```bash
   npm run dev
   ```
5. Open the web app at [http://localhost:5173](http://localhost:5173).

---

## 🗄️ 5. How to Connect a New Supabase Database

To connect a production PostgreSQL database:

1. **Create a Supabase Project**:
   - Sign up or log in at [supabase.com](https://supabase.com).
   - Click **New Project**, choose an organization, assign a database password, and select your preferred region.
2. **Retrieve Connection Details**:
   - In your Supabase dashboard, go to **Project Settings** -> **Database**.
   - Copy the **Connection URI** (Connection pooling URI on port `6543` or direct URI on port `5432`).
   - Go to **Project Settings** -> **API** and copy:
     - **Project URL**
     - **anon / public key**
     - **service_role key**
3. **Execute the Database Schemas**:
   - In Supabase, navigate to the **SQL Editor**.
   - Execute the schema files in this exact sequence:
     1. `database/schema/database_schema.sql` (Creates users, sensor devices, telemetry records, climate tables, alerts, predictions)
     2. `database/schema/01_nasa_observations.sql` (Creates NASA POWER observations table and unique indexes)
     3. `database/schema/02_isro_tables.sql` (Creates ISRO satellite catalog, disaster events, and file registry)
     4. `database/schema/03_agriculture_tables.sql` (Creates precision agriculture farms, plots, crops, soil tests, and irrigation tables)
4. **Update `backend/.env`**:
   ```ini
   SUPABASE_URL=https://your-project.supabase.co
   SUPABASE_ANON_KEY=your_supabase_anon_key
   SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
   SUPABASE_DB_URL=postgresql://postgres.your-project:your-password@aws-0-region.pooler.supabase.com:6543/postgres
   ```
5. Restart your FastAPI backend. The application will immediately connect to your Supabase PostgreSQL cluster with full SSL encryption.

---

## 🛰️ 6. Configuring NASA POWER and MOSDAC / ISRO Integrations

### NASA POWER Integration
- **Status**: **Fully LIVE and Publicly Accessible**.
- **Credentials Required**: **None**. NASA POWER provides free open access for academic, research, and non-commercial climate analysis.
- **Base URL**: `https://power.larc.nasa.gov/api/temporal/daily/point`
- **What it does**: Queries daily solar and meteorological parameters (`T2M`, `T2M_MAX`, `T2M_MIN`, `RH2M`, `PRECTOTCORR`, `WS10M`, `PS`, `ALLSKY_SFC_SW_DWN`) by point coordinates (latitude & longitude) across specified date intervals.
- **Verification**: Call `GET /api/climate/nasa/sync?latitude=28.6139&longitude=77.2090&start_date=2024-01-01&end_date=2024-01-05` to pull real observations from NASA.

### SAC-ISRO MOSDAC Integration
- **Status**:
  - **OpenSearch Catalog Browsing**: **LIVE & Open**. No login required.
  - **Granule / Satellite File Downloading**: **Requires Registered Account**.
- **Account Registration**:
  1. Register for an account on the official Space Applications Centre (SAC-ISRO) portal: [https://mosdac.gov.in](https://mosdac.gov.in).
  2. Once your registration is confirmed by MOSDAC, add your credentials in `backend/.env`:
     ```ini
     MOSDAC_USERNAME=your_registered_mosdac_username
     MOSDAC_PASSWORD=your_registered_mosdac_password
     ```
  3. Template configuration files for standalone ISRO batch downloads are located in `data/isro/mosdac/land_surface_temperature/config.json.template`.
- **Supported Satellite Missions**: INSAT-3D, INSAT-3DR, INSAT-3DS (Sounder & Imager products: LST, SST, AOD, Rainfall Rate, Cloud Microphysics).

### Other ISRO Portals
- **BHOONIDHI (NRSC)**: High-resolution multispectral imagery (Resourcesat-2/2A). Requires client credentials from NRSC for automated API downloads (`BHOONIDHI_CLIENT_ID`, `BHOONIDHI_API_KEY`).
- **VEDAS (SAC)**: Geospatial applications and vegetation monitoring (AWiFS NDVI, SWDI drought index). Open WMS layers.
- **Bhuvan (NRSC)**: Indian national geo-portal for flood inundation and disaster risk mapping (NDEM radar layers).

---

## 🚦 7. Feature Status Matrix: Live vs. Simulated vs. Hardware

| Feature | Operational Status | Dependencies / Requirements |
| :--- | :--- | :--- |
| **Command Center Dashboard** | **LIVE** | Works out-of-the-box with simulated or real telemetry. |
| **3D Interactive Digital Twin** | **LIVE** | Three.js WebGL canvas; renders in any modern browser. |
| **NASA POWER Sync** | **LIVE** | Open NASA API, no API key needed. |
| **ISRO MOSDAC Catalog Search**| **LIVE** | OpenSearch endpoint on `mosdac.gov.in`, no credentials required. |
| **ISRO Granule File Downloads** | **LIVE (Credentials Required)** | Requires approved SAC-ISRO MOSDAC account credentials. |
| **ML Anomaly & Risk Prediction** | **LIVE** | Scikit-learn statistical model pipeline embedded in backend. |
| **AI Climate Orb (Chatbot)** | **LIVE (API Key Required)** | Requires Google Gemini API Key (`GEMINI_API_KEY`). |
| **OpenWeather Live Weather** | **LIVE (API Key Required)** | Requires free OpenWeather API Key (`OPENWEATHER_API_KEY`). |
| **Precision Agriculture Engine** | **LIVE** | Soil card parsing, N-P-K recommendation rules, crop calendars. |
| **IoT Telemetry Streaming** | **SIMULATED / LIVE** | Set `SENSOR_MODE=simulation` (default) for realistic synthetic feeds, or switch to `real` when ESP32 hardware is streaming. |
| **Physical ESP32 Microcontrollers**| **HARDWARE-DEPENDENT** | Requires ESP32-S3 boards and physical sensors. Source sketches located in `iot/esp32/`. |
| **Android Mobile Application** | **LIVE** | Pre-compiled release APK included at `frontend/android/app/build/outputs/apk/release/app-release.apk`. |

---

## 📱 8. Android Application & APK Guide

ClimaXTwin includes a native Android wrapper built with **Capacitor 6**.

### Installing the Pre-Compiled APK
1. Locate the APK file in the archive:
   `frontend/android/app/build/outputs/apk/release/app-release.apk`
2. Transfer `app-release.apk` to your Android device (via USB, Google Drive, or local file share).
3. Tap on the file on your device to install (**Allow installation from unknown sources** if prompted).
4. Note: In the app settings or environment, ensure the mobile app can reach your backend's network IP (or your deployed cloud backend URL).

### Building or Modifying the Android Project
If you have Android Studio installed and wish to rebuild or modify the Android app:
```bash
cd frontend
npm install
npm run build
npx cap sync android
npx cap open android
```
Then build the project directly from Android Studio (**Build -> Build Bundle(s) / APK(s) -> Build APK(s)**).

---

## 🧪 9. Running Tests

To run the automated backend test suite:
```bash
cd backend
pytest
```
The test suite validates:
- User authentication, JWT tokens, and password hashing
- NASA POWER API data parsing, validation, and sentinel value cleaning
- Precision agriculture and soil health calculations
- Environmental alert threshold rules and anomaly scoring
- Pre-ingestion sensor audit and data verification engine

---

## 🛡️ 10. Summary Checklist for Recipients

1. [ ] Install Python 3.11 and Node.js 20.
2. [ ] Backend: Copy `backend/.env.example` to `backend/.env`.
3. [ ] Backend: Install dependencies (`pip install -r requirements.txt`) and start server (`uvicorn app.main:app --reload`).
4. [ ] Frontend: Copy `frontend/.env.example` to `frontend/.env`.
5. [ ] Frontend: Install dependencies (`npm install`) and start server (`npm run dev`).
6. [ ] (Optional) Add your Gemini API key to enable the AI Climate Orb chatbot.
7. [ ] (Optional) Connect your own Supabase database by applying SQL scripts in `database/schema/`.
8. [ ] (Optional) Install `app-release.apk` on an Android device to test the mobile experience.
