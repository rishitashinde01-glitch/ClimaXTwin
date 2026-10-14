/*
  ClimaXTwin - ESP32-S3 DevKit Telemetry & Sensor Firmware Sketch
  Controller: ESP32-S3 DevKit Board (WROOM-1 N16R8 variant)
  Sensors (8):
   1. BME280 (I2C 0x76): Temp, Humidity, Pressure
   2. BH1750 (I2C 0x23): Ambient Light (lux)
   3. YL-83 + LM393: Raindrop Analog/Digital
   4. Capacitive Soil Moisture v1.2: Soil % & ADC
   5. DS18B20 (OneWire GPIO 7 with 4.7kΩ pullup): Probe Temp
   6. Analog pH Kit (E-201-C + pH-4502C): pH Value & Status
   7. Analog TDS Kit: Dissolved Solids (ppm)
   8. Analog Turbidity Kit: Water Cloudiness (NTU)
  Indicators & Display:
   - LCD 16x2 (I2C 0x27) / OLED 0.96" (I2C 0x3C)
   - 3-Level LED Alert Beacon (Green=GPIO 10, Yellow=GPIO 11, Red=GPIO 12)
*/

#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>
#include "../src/config.h"

// Wi-Fi Credentials & Backend API Endpoint
const char* WIFI_SSID = "YOUR_WIFI_SSID";
const char* WIFI_PASS = "YOUR_WIFI_PASSWORD";
const char* SERVER_URL = "http://YOUR_SERVER_IP:8000/api/sensors/telemetry";

unsigned long lastTelemetryTime = 0;

void setupLEDs() {
  pinMode(LED_GREEN_PIN, OUTPUT);
  pinMode(LED_YELLOW_PIN, OUTPUT);
  pinMode(LED_RED_PIN, OUTPUT);
  // Initial Boot State: Yellow LED active during initialization
  digitalWrite(LED_GREEN_PIN, LOW);
  digitalWrite(LED_YELLOW_PIN, HIGH);
  digitalWrite(LED_RED_PIN, LOW);
}

void setLEDBeacon(const String& state) {
  if (state == "RED") {
    digitalWrite(LED_GREEN_PIN, LOW);
    digitalWrite(LED_YELLOW_PIN, LOW);
    digitalWrite(LED_RED_PIN, HIGH);
  } else if (state == "YELLOW") {
    digitalWrite(LED_GREEN_PIN, LOW);
    digitalWrite(LED_YELLOW_PIN, HIGH);
    digitalWrite(LED_RED_PIN, LOW);
  } else { // GREEN
    digitalWrite(LED_GREEN_PIN, HIGH);
    digitalWrite(LED_YELLOW_PIN, LOW);
    digitalWrite(LED_RED_PIN, LOW);
  }
}

void connectWiFi() {
  if (WiFi.status() == WL_CONNECTED) return;
  Serial.print("Connecting to Wi-Fi: ");
  Serial.println(WIFI_SSID);
  WiFi.begin(WIFI_SSID, WIFI_PASS);
  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED && attempts < 20) {
    delay(500);
    Serial.print(".");
    attempts++;
  }
  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("\n[Wi-Fi] Connected! IP: " + WiFi.localIP().toString());
  } else {
    Serial.println("\n[Wi-Fi] Connection pending / Retrying...");
  }
}

void sendTelemetry() {
  if (WiFi.status() != WL_CONNECTED) {
    connectWiFi();
    if (WiFi.status() != WL_CONNECTED) return;
  }

  StaticJsonDocument<1024> doc;
  doc["device_code"] = DEVICE_CODE;
  doc["device_type"] = BOARD_MODEL;
  doc["display_type"] = (CONFIG_DISPLAY_TYPE == DISPLAY_LCD1602) ? "LCD1602_I2C" : "OLED_SSD1306";

  if (SENSOR_TEST_MODE) {
    // Generate realistic test telemetry for all 8 sensors
    float temp = 27.5 + (random(-20, 20) / 10.0);
    float hum = 62.0 + (random(-50, 50) / 10.0);
    float press = 1012.5 + (random(-10, 10) / 10.0);
    float lux = 1540.0 + random(0, 500);
    bool rain_detected = (random(0, 10) > 7);
    float soil_pct = 45.0 + random(-10, 10);
    float probe_temp = temp - 1.2;
    float ph_val = 7.1 + (random(-3, 3) / 10.0);
    float tds_val = 210.0 + random(0, 40);
    float ntu_val = 3.2 + (random(-10, 10) / 10.0);

    doc["bme280_temperature"] = temp;
    doc["bme280_humidity"] = hum;
    doc["bme280_pressure"] = press;
    doc["bh1750_illuminance"] = lux;
    doc["yl83_rain_detected"] = rain_detected;
    doc["yl83_rain_raw"] = rain_detected ? 1200 : 3800;
    doc["yl83_rain_status"] = rain_detected ? "Rain Detected" : "No Rain";
    doc["soil_moisture_percent"] = soil_pct;
    doc["soil_moisture_raw"] = 2200;
    doc["soil_condition"] = "Moderate";
    doc["ds18b20_temperature"] = probe_temp;
    doc["ph_value"] = ph_val;
    doc["ph_status"] = "Neutral";
    doc["ph_calibration_status"] = "Calibrated";
    doc["tds_ppm"] = tds_val;
    doc["tds_status"] = "Good Water Quality";
    doc["tds_calibration_status"] = "Calibrated";
    doc["turbidity_raw"] = 3100;
    doc["turbidity_ntu"] = ntu_val;
    doc["water_clarity_status"] = "Clear Water";
    doc["led_status"] = "GREEN";
    doc["simulated"] = true;

    setLEDBeacon("GREEN");
  } else {
    // Read physical hardware pins (populated with actual sensor drivers in hardware environment)
    doc["simulated"] = false;
  }

  HTTPClient http;
  http.begin(SERVER_URL);
  http.addHeader("Content-Type", "application/json");

  String jsonBody;
  serializeJson(doc, jsonBody);

  int httpCode = http.POST(jsonBody);
  if (httpCode > 0) {
    Serial.printf("[HTTP] POST Response Code: %d\n", httpCode);
  } else {
    Serial.printf("[HTTP] POST failed, error: %s\n", http.errorToString(httpCode).c_str());
  }
  http.end();
}

void setup() {
  Serial.begin(115200);
  delay(1000);
  Serial.println("==============================================");
  Serial.println("   ClimaXTwin ESP32-S3 Sensor System Ready    ");
  Serial.println("==============================================");

  setupLEDs();
  connectWiFi();
}

void loop() {
  unsigned long now = millis();
  if (now - lastTelemetryTime >= TELEMETRY_INTERVAL_MS) {
    lastTelemetryTime = now;
    sendTelemetry();
  }
}

