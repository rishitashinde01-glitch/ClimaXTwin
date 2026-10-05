from typing import Dict, Any, List, Optional
from app.integrations.gemini import GeminiClient
from app.services.climate_service import ClimateService

class ChatbotService:
    """Service connecting user messages to Gemini AI with injected ClimaXTwin DB telemetry context."""

    @staticmethod
    def process_chat_message(user_message: str, user_id: str) -> Dict[str, Any]:
        # Retrieve context from live climate service
        climate_context = ClimateService.get_current_climate()
        
        gemini_client = GeminiClient()
        assistant_reply = gemini_client.generate_climate_response(user_message, context=climate_context)

        return {
            "user_id": user_id,
            "user_message": user_message,
            "assistant_reply": assistant_reply,
            "context_injected": climate_context
        }

    @staticmethod
    def get_chat_history(user_id: str) -> List[Dict[str, Any]]:
        return [
            {"sender": "user", "message": "What is the current temperature?"},
            {"sender": "assistant", "message": "The current temperature at Central Station is 28.4°C."}
        ]
