# ClimaXTwin IoT Firmware & Telemetry Subsystem

This directory contains ESP32 micro-controller sketches and MQTT scripts.

## Contents
- `esp32/climate_sensor/`: Arduino/C++ firmware sketch reading DHT22/BME280 temperature & soil moisture.
- `esp32/air_quality_sensor/`: Firmware sketch reading PM2.5/PM10 particulate sensors (SDS011 / MQ135).
- `mqtt/publisher/`: Python script simulating hardware sensor MQTT publishing.
- `mqtt/subscriber/`: Python worker subscribing to MQTT broker and posting readings to FastAPI backend.
