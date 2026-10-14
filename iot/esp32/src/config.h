// Sensor pin configuration and constants for ClimaXTwin ESP32-S3 DevKit (WROOM-1 N16R8)
#ifndef CONFIG_H
#define CONFIG_H

// Controller Model & Identification
#define BOARD_MODEL           "ESP32-S3-DevKitC-1"
#define DEVICE_CODE           "ESP32-S3-CLIMAX-01"

// I2C Bus Pins (BME280, BH1750, LCD1602 / OLED)
#define I2C_SDA_PIN           8   // GPIO 8 SDA
#define I2C_SCL_PIN           9   // GPIO 9 SCL

// Display Selection (Supported: DISPLAY_LCD1602, DISPLAY_OLED_SSD1306, DISPLAY_NONE)
#define DISPLAY_LCD1602       1
#define DISPLAY_OLED_SSD1306  2
#define DISPLAY_NONE          0
#define CONFIG_DISPLAY_TYPE   DISPLAY_LCD1602 // Primary display choice

#define I2C_LCD_ADDR          0x27  // PCF8574 I2C backpack address
#define I2C_OLED_ADDR         0x3C  // SSD1306 OLED I2C address

// Sensor Pin Mapping (Proposed ESP32-S3 GPIO Assignments)
// 1. BME280 Environmental Sensor (I2C: 0x76 or 0x77)
#define BME280_I2C_ADDR       0x76

// 2. BH1750 Ambient Light Sensor (I2C: 0x23)
#define BH1750_I2C_ADDR       0x23

// 3. YL-83 Raindrop Sensor with LM393 Comparator
#define YL83_ANALOG_PIN       4   // GPIO 4 (ADC1_CH3) - via 1k/2k voltage divider if 5V module
#define YL83_DIGITAL_PIN      5   // GPIO 5 (Digital rain detection pulse/level)

// 4. Capacitive Soil Moisture Sensor v1.2
#define SOIL_MOISTURE_PIN     6   // GPIO 6 (ADC1_CH5) Analog input

// 5. DS18B20 Waterproof Temperature Probe (OneWire)
#define DS18B20_ONEWIRE_PIN   7   // GPIO 7 (Requires 4.7kΩ pull-up resistor to 3.3V)

// 6. Analog pH Sensor Kit (E-201-C + pH-4502C)
#define PH_SENSOR_PIN         1   // GPIO 1 (ADC1_CH0) - via 1k/2k voltage divider if 5V output

// 7. Analog TDS Sensor Kit
#define TDS_SENSOR_PIN        2   // GPIO 2 (ADC1_CH1) - via 1k/2k voltage divider if 5V output

// 8. Analog Turbidity Sensor Kit
#define TURBIDITY_SENSOR_PIN  3   // GPIO 3 (ADC1_CH2) - via 1k/2k voltage divider if 5V output

// Three-Level LED Alert Beacon GPIO Pins
#define LED_GREEN_PIN         10  // GPIO 10 (Normal - 220Ω / 330Ω resistor)
#define LED_YELLOW_PIN        11  // GPIO 11 (Warning - 220Ω / 330Ω resistor)
#define LED_RED_PIN           12  // GPIO 12 (Critical - 220Ω / 330Ω resistor)

// Calibration Constants (Adjust per physical probe calibration)
#define SOIL_ADC_DRY          3200   // Raw ADC in dry air
#define SOIL_ADC_WET          1400   // Raw ADC in water

#define PH_ADC_7_NEUTRAL      2048   // Raw ADC at pH 7.0 (adjust)
#define PH_VOLTS_PER_PH       0.18   // Calibration factor

#define TDS_REF_VOLTAGE       3.3    // ADC Reference voltage (V)

#define TURBIDITY_CLEAR_ADC   3300   // Raw ADC for clear water

// Telemetry Transmission Interval (ms)
#define TELEMETRY_INTERVAL_MS 5000

// Sensor Test Mode (true = generate realistic mock values, false = read physical sensors)
#define SENSOR_TEST_MODE      true

#endif // CONFIG_H

