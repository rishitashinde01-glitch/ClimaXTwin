/*
  ClimaXTwin - ESP32 Air Quality Sensor Firmware Sketch
  Sensors: PM2.5/PM10 Particulate Matter Sensor (SDS011 / MQ135)
  Protocols: WiFi, MQTT
*/

#include <WiFi.h>
#include <PubSubClient.h>

void setup() {
  Serial.begin(115200);
  Serial.println("Initializing ClimaXTwin ESP32 Air Quality Sensor...");
}

void loop() {
  // AQI sampling loop
  delay(10000);
}
