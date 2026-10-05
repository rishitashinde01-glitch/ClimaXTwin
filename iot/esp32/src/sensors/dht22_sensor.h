// DHT22 sensor header
#ifndef DHT22_SENSOR_H
#define DHT22_SENSOR_H

#include <Arduino.h>
#include <DHT.h>
#include  config.h

class DHT22Sensor {
public:
    DHT22Sensor();
    void begin(uint8_t pin);
    bool read(); // true if reading succeeded
    float getTemperature() const { return temperature; }
    float getHumidity() const { return humidity; }
private:
    DHT dht;
    float temperature = NAN;
    float humidity = NAN;
    bool valid = false;
};

#endif // DHT22_SENSOR_H
