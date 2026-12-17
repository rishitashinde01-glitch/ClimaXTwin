from typing import Dict, Any, List, Optional
from app.integrations.openai import OpenAIClient, OpenAIConfigurationError
from app.services.climate_service import ClimateService

class ChatbotService:
    """Service connecting user messages to OpenAI with live ClimaXTwin telemetry context."""

    @staticmethod
    def _telemetry_reply(user_message: str, context: Dict[str, Any]) -> str:
        question = user_message.lower()
        temperature = context.get("temperature", "unknown")
        humidity = context.get("humidity", "unknown")
        aqi = context.get("aqi", "unknown")
        soil_moisture = context.get("soil_moisture", "unknown")
        precipitation = context.get("precipitation", "unknown")

        if any(term in question for term in ("temperature", "temp", "hot", "cold")):
            answer = f"Current surface temperature: {temperature}°C."
        elif any(term in question for term in ("humidity", "humid")):
            answer = f"Current humidity: {humidity}%."
        elif any(term in question for term in ("air quality", "aqi", "pollution", "pm2.5")):
            answer = f"Current air quality index (AQI): {aqi}."
        elif any(term in question for term in ("rain", "precipitation", "precip")):
            answer = f"Current precipitation: {precipitation} mm/h."
        elif any(term in question for term in ("soil", "moisture")):
            answer = f"Current soil moisture: {soil_moisture}%."
        else:
            answer = (
                f"Current telemetry: temperature {temperature}°C, humidity {humidity}%, "
                f"AQI {aqi}, soil moisture {soil_moisture}%, "
                f"precipitation {precipitation} mm/h."
            )

        return (
            "OpenAI is not configured, so this is a live-telemetry response, "
            "not a ChatGPT-generated answer. Add OPENAI_API_KEY to enable AI chat.\n\n"
            f"{answer}"
        )

    @staticmethod
    def process_chat_message(user_message: str, user_id: str) -> Dict[str, Any]:
        # Retrieve context from live climate service
        climate_context = ClimateService.get_current_climate()
        
        try:
            assistant_reply = OpenAIClient().generate_climate_response(
                user_message, context=climate_context
            )
            response_mode = "openai"
        except OpenAIConfigurationError:
            assistant_reply = ChatbotService._telemetry_reply(
                user_message, climate_context
            )
            response_mode = "telemetry_fallback"

        return {
            "user_id": user_id,
            "user_message": user_message,
            "assistant_reply": assistant_reply,
            "context_injected": climate_context,
            "response_mode": response_mode,
        }

    @staticmethod
    def get_chat_history(user_id: str) -> List[Dict[str, Any]]:
        return [
            {"sender": "user", "message": "What is the current temperature?"},
            {"sender": "assistant", "message": "The current temperature at Central Station is 28.4°C."}
        ]
