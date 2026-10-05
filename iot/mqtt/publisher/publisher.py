import paho.mqtt.client as mqtt
import json
import time

BROKER = "broker.hivemq.com"
PORT = 1883
TOPIC = "climaxiwin/sensors/ESP32_NODE_01"

def publish_mock_telemetry():
    client = mqtt.Client()
    client.connect(BROKER, PORT, 60)
    print(f"Connected to MQTT Broker {BROKER}:{PORT}. Publishing telemetry to {TOPIC}...")
    
    payload = {
        "device_code": "ESP32_NODE_01",
        "temperature": 28.4,
        "humidity": 65.0,
        "pressure": 1013.25,
        "soil_moisture": 38.5,
        "timestamp": time.time()
    }
    client.publish(TOPIC, json.dumps(payload))
    print(f"Published payload: {payload}")

if __name__ == "__main__":
    publish_mock_telemetry()
