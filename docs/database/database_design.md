# ClimaXTwin - Database Design Document

## Schema Entity Relationship Design

### Entity Relationships

```
User (1) ----< (N) Chat Messages
User (1) ----< (N) Notifications
User (1) ----< (N) Locations

Location (1) ----< (N) Sensor Devices
Location (1) ----< (N) Climate Records
Location (1) ----< (N) Weather Records

Sensor Device (1) ----< (N) Sensor Readings

Climate Record (1) ----< (N) Predictions
Climate Record (1) ----< (N) Anomalies
Climate Record (1) ----< (N) Verification Records
```

### Table Definitions Summary

1. `users`: ID, email, hashed_password, full_name, role, created_at
2. `locations`: ID, user_id, name, latitude, longitude, elevation, city, country
3. `sensor_devices`: ID, location_id, device_code, device_type, status, last_seen
4. `sensor_readings`: ID, sensor_id, temperature, humidity, pressure, air_quality_pm25, air_quality_pm10, soil_moisture, timestamp
5. `climate_records`: ID, location_id, avg_temperature, humidity, precipitation, aqi, timestamp
6. `weather_records`: ID, location_id, source (OpenWeather/NASA), raw_payload, fetched_at
7. `predictions`: ID, climate_record_id, metric_name, predicted_value, confidence, horizon_hours, target_timestamp
8. `anomalies`: ID, climate_record_id, metric_name, anomaly_score, severity, detected_at
9. `verification_records`: ID, climate_record_id, status (VALID/INVALID/SUSPICIOUS/MISSING), checked_rules, notes
10. `alerts`: ID, type, title, message, severity, timestamp
11. `notifications`: ID, user_id, alert_id, is_read, sent_at
12. `chat_messages`: ID, user_id, sender (user/assistant), message, context_data, timestamp
