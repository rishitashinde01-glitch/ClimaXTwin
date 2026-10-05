# ClimaXTwin — Hardware Integration Guide

## Overview

ClimaXTwin supports two sensor modes:

| Mode | Description |
|------|-------------|
| `simulation` | Backend generates realistic synthetic data. Frontend polls as normal. No ESP32 required. |
| `real` | ESP32 posts live telemetry to `/api/sensors/telemetry`. Backend persists it and marks devices online/offline. |

---

## Sensor List

| Sensor | Measures | ESP32 GPIO | Interface |
|--------|----------|------------|-----------|
| DHT22 | Temperature (°C), Humidity (%) | GPIO 4 | Digital 1-wire |
| MQ-135 | Air Quality Index (ppm) | GPIO 34 (ADC) | Analog |
| PMS5003 | PM2.5, PM10 (µg/m³) | RX=GPIO16, TX=GPIO17 | UART |
| Capacitive Soil Moisture | Soil moisture (%) | GPIO 35 (ADC) | Analog |
| Rain Gauge | Rainfall (mm/h) | GPIO 5 | Digital Interrupt |

---

## Environment Variables

```env
# simulation | real
SENSOR_MODE=simulation

# Frontend polling interval (ms)
SENSOR_POLL_INTERVAL=5000

# Device marked OFFLINE after this many ms without telemetry
SENSOR_OFFLINE_TIMEOUT=30000
```

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/sensors/telemetry` | Ingest ESP32 telemetry |
| GET | `/api/sensors/latest` | Latest reading per device |
| GET | `/api/sensors/history` | Telemetry history (optional `device_code`, `limit`) |
| GET | `/api/sensors/status` | System status, mode, device health |
| GET | `/api/sensors/{device_code}` | Single device details + latest |
| GET | `/api/sensors/simulate` | Sample simulated payload (no persist) |

---

## Telemetry JSON (ESP32 POST)

```json
{
  "device_code": "ESP32-001",
  "device_type": "esp32_node",
  "temperature": 28.4,
  "humidity": 64.2,
  "pressure": 1013.2,
  "pm25": 31.4,
  "pm10": 58.2,
  "air_quality_index": 115.0,
  "soil_moisture": 47.8,
  "rainfall": 2.4,
  "simulated": false
}
```

POST to: `http://<your-server-ip>:8000/api/sensors/telemetry`

---

## Offline Detection

If a device does not post telemetry within `SENSOR_OFFLINE_TIMEOUT` milliseconds,
its status is automatically set to `offline` by the backend on each status query.

---

## ESP32 Arduino / PlatformIO Quickstart

```cpp
#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>

const char* WIFI_SSID = "YOUR_WIFI";
const char* WIFI_PASS = "YOUR_PASSWORD";
const char* SERVER_URL = "http://YOUR_SERVER_IP:8000/api/sensors/telemetry";

void postTelemetry(float temp, float hum, float pm25, float pm10, float soil, float rain) {
  HTTPClient http;
  http.begin(SERVER_URL);
  http.addHeader("Content-Type", "application/json");

  StaticJsonDocument<256> doc;
  doc["device_code"]  = "ESP32-001";
  doc["temperature"]  = temp;
  doc["humidity"]     = hum;
  doc["pm25"]         = pm25;
  doc["pm10"]         = pm10;
  doc["soil_moisture"]= soil;
  doc["rainfall"]     = rain;
  doc["simulated"]    = false;

  String body;
  serializeJson(doc, body);
  int code = http.POST(body);
  http.end();
}
```

---

## Data Source Labels

All data in the ClimaXTwin UI is labelled with its source:

- 🟡 **SIMULATED** — backend-generated synthetic values
- 🟢 **REAL SENSOR** — live ESP32 telemetry
- 🔵 **NASA POWER** — NASA satellite climate data
- 🟦 **WEATHER API** — OpenWeatherMap data
- 🟣 **ML PREDICTION** — AI/ML model output
