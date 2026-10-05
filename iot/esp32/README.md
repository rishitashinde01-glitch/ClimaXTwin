# ClimaXTwin ESP32 Firmware

This directory contains the Arduino‑compatible source code for the ESP32 that reads the five physical sensors, connects to Wi‑Fi, and posts telemetry to the ClimaXTwin FastAPI backend.

## Project layout
```
iot/esp32/
├── README.md                # Build and upload instructions
├── src/
│   ├── main.cpp            # Entry point, loops telemetry
│   ├── config.h            # Pin mapping and constants
│   ├── secrets.h.example   # Wi‑Fi credentials (user‑provided)
│   ├── sensors/
│   │   ├── dht22_sensor.h
│   │   ├── dht22_sensor.cpp
│   │   ├── mq135_sensor.h
│   │   ├── mq135_sensor.cpp
│   │   ├── pms5003_sensor.h
│   │   ├── pms5003_sensor.cpp
│   │   ├── soil_moisture_sensor.h
│   │   ├── soil_moisture_sensor.cpp
│   │   ├── rain_gauge_sensor.h
│   │   └── rain_gauge_sensor.cpp
│   ├── networking/
│   │   ├── wifi_manager.h
│   │   └── wifi_manager.cpp
│   └── communication/
│       ├── telemetry_client.h
│       └── telemetry_client.cpp
```

## Building & uploading
1. Install the Arduino IDE (or VS Code + PlatformIO).
2. Add the **ESP32 board** via the Boards Manager (`espressif/esp32`).
3. Open `iot/esp32/src/main.cpp` in the IDE.
4. Create `secrets.h` from `secrets.h.example` and fill in your Wi‑Fi SSID/password and the backend URL/IP.
5. Select the correct ESP32 board (e.g., **ESP32 Dev Module**) and COM port.
6. Verify → Upload.
7. Open the Serial Monitor (115200 baud) to see startup logs.

## Required Arduino libraries
| Library | Install via | Reason |
|---------|-------------|--------|
| **DHT sensor library** (Adafruit) | Library Manager (`Adafruit DHT sensor library`) | Reads temperature & humidity from DHT22 |
| **ArduinoJson** | Library Manager (`ArduinoJson`) | Builds the JSON payload for the HTTP POST |
| **WiFi** (built‑in) | – | Wi‑Fi connectivity |
| **HTTPClient** (built‑in) | – | HTTP POST to backend |
| **HardwareSerial** (built‑in) | – | Communication with PMS5003 |

No extra libraries are required for MQ‑135 (analog read), soil moisture (analog read), or rain‑gauge (interrupt).

## Testing without hardware
Set `#define SENSOR_TEST_MODE true` in `config.h`. The firmware will generate realistic‑looking random values and still POST to the backend, allowing end‑to‑end verification.

## Voltage / level‑shifting notes
* ESP32 GPIO is **3.3 V**.
* Many sensor modules (especially the PMS5003 and DHT22 breakout boards) already operate at 3.3 V, but check the datasheet.
* The MQ‑135 analog output may be 5 V; use a **voltage divider** or **logic‑level shifter** to bring the signal down to ≤3.3 V before connecting to GPIO 35.
* The rain‑gauge pulse output is usually open‑collector; a pull‑up resistor to 3.3 V is sufficient.
* Power the sensors from the ESP32’s 3.3 V regulator where possible; otherwise provide a separate 5 V source and ensure grounds are common.

---
