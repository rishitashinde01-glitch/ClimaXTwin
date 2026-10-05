import paho.mqtt.client as mqtt
import json

BROKER = "broker.hivemq.com"
PORT = 1883
TOPIC = "climaxiwin/sensors/#"

def on_message(client, userdata, msg):
    try:
        data = json.loads(msg.payload.decode('utf-8'))
        print(f"Received MQTT Telemetry on topic '{msg.topic}': {data}")
        # Ingest reading to FastAPI backend / verification service
    except Exception as e:
        print(f"Error processing MQTT message: {e}")

def run_subscriber():
    client = mqtt.Client()
    client.on_message = on_message
    client.connect(BROKER, PORT, 60)
    client.subscribe(TOPIC)
    print(f"Subscribed to topic '{TOPIC}'. Listening for incoming IoT telemetry...")
    client.loop_forever()

if __name__ == "__main__":
    run_subscriber()
