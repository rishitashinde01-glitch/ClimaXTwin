#ifndef MQ135_SENSOR_H
#define MQ135_SENSOR_H

#include <Arduino.h>
#include  config.h

class MQ135Sensor {
public:
    void begin(uint8_t pin);
    bool read(); // true if read succeeded
    int getRaw() const { return rawValue; }
    int getAirQuality() const { return airQuality; } // indicator value
private:
    uint8_t analogPin;
    int rawValue = 0;
    int airQuality = 0; // placeholder indicator
};

#endif // MQ135_SENSOR_H
