# ClimaXTwin ESP32-S3 Firmware & Hardware Integration Guide

This directory contains the firmware source code for the **ESP32-S3 DevKit Board (WROOM-1, N16R8 variant)** that reads the eight finalized physical sensors, drives the status display and physical 3-level LED alert beacon, connects to Wi-Fi, and posts telemetry to the ClimaXTwin FastAPI backend.

---

## 1. Controller & Display Options

- **Microcontroller**: ESP32-S3 DevKit Board (WROOM-1, N16R8 variant, dual USB Type-C, PCB trace antenna).
- **Display Support**:
  - Primary: 16×2 Character LCD with PCF8574 I2C backpack (Address `0x27`).
  - Alternative: 0.96-inch OLED Display with SSD1306 driver (Address `0x3C`).
  - Configurable via `#define CONFIG_DISPLAY_TYPE` in `src/config.h`.

---

## 2. Finalized 8 Sensor Array

| # | Sensor Module | Measurement | Interface | ESP32-S3 Pin | Notes / Voltage |
|---|---------------|-------------|-----------|--------------|-----------------|
| 1 | **BME280** | Temp (°C), Humidity (%), Pressure (hPa) | I2C (`0x76`) | SDA=GPIO 8, SCL=GPIO 9 | 3.3V power |
| 2 | **BH1750 (GY-30)** | Ambient Light (lux) | I2C (`0x23`) | SDA=GPIO 8, SCL=GPIO 9 | 3.3V power |
| 3 | **YL-83 + LM393** | Raindrop Detection (Raw & Status) | Analog & Digital | Analog=GPIO 4, Digital=GPIO 5 | Divider if 5V module |
| 4 | **Capacitive Soil Moisture v1.2** | Soil Moisture (% & Raw ADC) | Analog | GPIO 6 (ADC1_CH5) | 3.3V analog output |
| 5 | **DS18B20** | Waterproof Probe Temp (°C) | OneWire | GPIO 7 | **4.7 kΩ pull-up** to 3.3V |
| 6 | **E-201-C + pH-4502C** | Liquid/Sample pH | Analog | GPIO 1 (ADC1_CH0) | Via 1k/2k divider if 5V |
| 7 | **Analog TDS Kit** | Dissolved Solids (ppm) | Analog | GPIO 2 (ADC1_CH1) | Via 1k/2k divider if 5V |
| 8 | **Analog Turbidity Kit** | Water Cloudiness / NTU | Analog | GPIO 3 (ADC1_CH2) | Via 1k/2k divider if 5V |

---

## 3. Three-Level LED Alert Beacon & Resistor Inventory

| LED / Indicator | GPIO Pin | Resistor | Trigger Rule |
|-----------------|----------|----------|--------------|
| **Green LED** (Normal) | GPIO 10 | 1 × 220 Ω / 330 Ω | All sensor parameters within normal thresholds |
| **Yellow LED** (Warning) | GPIO 11 | 1 × 220 Ω / 330 Ω | Threshold deviation, missing reading, uncalibrated state |
| **Red LED** (Critical) | GPIO 12 | 1 × 220 Ω / 330 Ω | Critical threshold violation or system/device fault |

### Voltage Dividers & Components
- **1 × 4.7 kΩ Resistor**: OneWire DATA pull-up for DS18B20 probe to 3.3V.
- **3 × 220 Ω / 330 Ω Resistors**: Current limiting for Green, Yellow, Red LEDs.
- **2 × 1 kΩ (upper) + 2 × 2 kΩ (lower) Resistors**: Voltage dividers for 5V analog output modules to protect ESP32 3.3V ADC inputs ($5\text{V} \times \frac{2\text{k}}{1\text{k} + 2\text{k}} \approx 3.33\text{V}$).

> ⚠️ **Electrical Warning**: ESP32-S3 GPIO pins operate strictly at **3.3V logic** and are not 5V tolerant. Always verify sensor module output voltages before wiring to GPIO or ADC pins.

---

## 4. Building & Uploading Firmware

1. Install **Arduino IDE** (or PlatformIO).
2. Add ESP32 support via Boards Manager (`espressif/esp32` v2.0+ or v3.0+).
3. Select board **ESP32S3 Dev Module** (USB CDC On Boot: Enabled).
4. Install required libraries via Arduino Library Manager:
   - `Adafruit BME280 Library`
   - `BH1750`
   - `OneWire` & `DallasTemperature`
   - `LiquidCrystal_I2C` / `Adafruit SSD1306`
   - `ArduinoJson` (v6 or v7)
5. Open `climate_sensor.ino` or `src/main.cpp`.
6. Configure Wi-Fi SSID, password, and backend API URL in `config.h` / `secrets.h`.
7. Upload firmware over USB-C data cable and open Serial Monitor (`115200` baud).

---

## 5. Testing Without Physical Sensors

Set `#define SENSOR_TEST_MODE true` in `config.h`. The firmware will generate realistic synthetic telemetry payloads for all 8 sensors and transmit them over Wi-Fi/HTTP to the backend for complete end-to-end integration testing.

