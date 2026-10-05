# ClimaXTwin - System Architecture Document

## Overview
ClimaXTwin is designed as a microservice-ready, decoupled, event-driven climate digital twin platform.

## High-Level System Layers

1. **Telemetry & Data Acquisition Layer**
   - ESP32 hardware nodes transmitting temperature, humidity, pressure, soil moisture, and air quality (PM2.5/PM10, CO2).
   - Protocol: MQTT over TLS, with HTTP REST fallback endpoint (`POST /api/sensors/data`).
   - External Data Connectors: OpenWeather API and NASA POWER API workers fetching macro-environmental context.

2. **Ingestion & Data Verification Engine**
   - Standardizes incoming payloads into standard schema formats.
   - Runs validation checks: range limits, null checks, timestamp sanity, spike detection, and cross-source API comparisons.
   - Assigns verification status: `VALID`, `INVALID`, `SUSPICIOUS`, `MISSING`.

3. **Core Backend & Data Layer (FastAPI + MySQL)**
   - Persistent storage via MySQL 8.0 indexed on location and timestamp.
   - Role-Based Access Control (RBAC) powered by JWT tokens.
   - Modular REST routing exposing sensor state, climate predictions, verification audit logs, and digital twin state.

4. **Machine Learning Pipeline Layer**
   - Anomaly Detection (Isolation Forest) flag unusual microclimate readings.
   - Time Series Predictive Models forecasting temperature, rainfall, and air quality trends.

5. **AI Chatbot Layer (Gemini)**
   - Context-aware retrieval engine that injects live climate DB telemetry into user queries.

6. **Notification Engine (FCM)**
   - Publishes real-time push alerts for severe weather warnings and sensor anomalies.

7. **Frontend Digital Twin Dashboard**
   - React + Vite SPA using Tailwind CSS, Recharts for analytics, Leaflet for GIS, and 3D digital twin visualization.
