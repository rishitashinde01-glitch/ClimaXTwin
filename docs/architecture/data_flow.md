# ClimaXTwin - Data Flow Architecture

## Data Flow Lifecycle

```
[ ESP32 Sensors ] ---> MQTT Broker ---> [ MQTT Subscriber ]
                                                |
                                                v
[ External APIs ] ---------------------> [ Verification Engine ]
  (OpenWeather/NASA)                            |
                                                v
                                         [ Database / ORM ]
                                                |
              +---------------------------------+---------------------------------+
              |                                 |                                 |
              v                                 v                                 v
      [ ML Inference ]                  [ Gemini AI Chatbot ]             [ Notification Engine ]
              |                                 |                                 |
              v                                 v                                 v
      (Predictions DB)                  (Contextual AI)                   (FCM Push Alerts)
              |                                 |                                 |
              +---------------------------------+---------------------------------+
                                                |
                                                v
                                      [ React Frontend ]
```

### 1. Ingestion Flow
1. IoT nodes publish telemetry JSON payloads to `climaxiwin/sensors/{device_id}`.
2. MQTT subscriber worker consumes telemetry and passes it to `VerificationService`.
3. Validated records are stored in `sensor_readings` and aggregated into `climate_records`.

### 2. External API Aggregation Flow
1. Periodic background tasks fetch daily NASA POWER datasets and hourly OpenWeather snapshots.
2. Data is written to `weather_records` for regional cross-validation.

### 3. ML Inference Flow
1. Triggered on new climate batch ingestion or scheduled job.
2. Inference engine evaluates records against trained Isolation Forest models and forecasting regressors.
3. Results stored in `anomalies` and `predictions` tables.
