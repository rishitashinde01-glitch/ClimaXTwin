#include "dht22_sensor.h"

DHT22Sensor::DHT22Sensor() : dht(DHT_PIN, DHTTYPE) {}

void DHT22Sensor::begin(uint8_t pin) {
    // DHT library expects pin in constructor, but we already set pin via macro
    dht.begin();
}

bool DHT22Sensor::read() {
    float t = dht.readTemperature();
    float h = dht.readHumidity();
    if (isnan(t) || isnan(h)) {
        valid = false;
        return false;
    }
    temperature = t;
    humidity = h;
    valid = true;
    return true;
}
