// Sensor pin configuration and constants for ClimaXTwin ESP32
#ifndef CONFIG_H
#define CONFIG_H

// Pin mapping (GPIO numbers)
#define DHT22_PIN            4   // Data pin
#define MQ135_PIN            35  // Analog output
#define SOIL_MOISTURE_PIN    34  // Analog output
#define RAIN_GAUGE_PIN       27  // Digital input (pulse)
#define PMS5003_RX_PIN       16  // UART RX
#define PMS5003_TX_PIN       17  // UART TX

// Calibration constants (user must adjust per hardware)
// Soil moisture raw ADC values for dry and wet soil
#define SOIL_DRY_VALUE       3000   // example dry value (adjust)
#define SOIL_WET_VALUE       1500   // example wet value (adjust)

// Rain gauge calibration: mm of rain per pulse (depends on gauge)
#define RAIN_MM_PER_PULSE    0.279   // example value, adjust per model

// Telemetry transmission interval (ms)
#define TELEMETRY_INTERVAL_MS 5000

// Sensor test mode (true = generate fake data, false = read actual sensors)
#define SENSOR_TEST_MODE     false

#endif // CONFIG_H
