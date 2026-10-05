# ClimaXTwin - Features & System Specifications

## Core Features List

1. **Environmental Sensor Management**
   - Device registration & health status tracking.
   - Dual ingestion interface: MQTT & HTTP REST API fallback.

2. **Multi-Source Climate Fusion**
   - Fusion of local IoT micro-sensors, OpenWeather API forecasts, and NASA POWER climate history.

3. **Multi-Tier Data Verification**
   - Range validation, spike detection, missing data flags, and cross-source API sanity audit (`VALID`, `INVALID`, `SUSPICIOUS`, `MISSING`).

4. **Predictive Climate Analytics**
   - 24h & 7-day forecasts for Temperature, Rainfall, and Air Quality (AQI).
   - Anomaly score computation via Machine Learning.

5. **AI Climate Assistant (Gemini)**
   - Conversational assistant grounded in real-time local sensor telemetry and historical trends.

6. **Interactive 3D Digital Twin**
   - Visualizing real-time microclimate nodes, sensor metrics, and heatmaps.

7. **Proactive Alerts & Notifications**
   - FCM integration for immediate notifications on extreme heatwaves, poor AQI, or severe rainfall.
