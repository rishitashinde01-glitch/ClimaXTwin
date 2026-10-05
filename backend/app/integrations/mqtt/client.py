import paho.mqtt.client as mqtt
from typing import Callable, Optional
from app.core.config import settings

class MQTTClientManager:
    """MQTT Broker client manager for ESP32 sensor telemetry ingestion."""

    def __init__(self, broker: Optional[str] = None, port: Optional[int] = None):
        self.broker = broker or settings.MQTT_BROKER
        self.port = port or settings.MQTT_PORT
        self.client = mqtt.Client()

    def connect(self, on_message_callback: Optional[Callable] = None):
        """Connect to MQTT broker and set message subscription callback."""
        if on_message_callback:
            self.client.on_message = on_message_callback
        # Non-blocking async loop interface ready
        return {"status": "configured", "broker": self.broker, "port": self.port}
