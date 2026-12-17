import logging

from fastapi import APIRouter, HTTPException

from app.integrations.openai import OpenAIServiceError
from app.schemas.chatbot import ChatMessageCreate
from app.services.chatbot_service import ChatbotService

router = APIRouter()
logger = logging.getLogger(__name__)

@router.post("/message", response_model=dict)
def send_chat_message(msg: ChatMessageCreate):
    """POST /api/chatbot/message - Send a prompt to OpenAI with live climate context."""
    try:
        return ChatbotService.process_chat_message(
            user_message=msg.message,
            user_id="00000000-0000-0000-0000-000000000000",
        )
    except OpenAIServiceError as exc:
        logger.warning("OpenAI chatbot request failed: %s", exc)
        raise HTTPException(
            status_code=502,
            detail="OpenAI could not generate a response. Please try again.",
        ) from exc

@router.get("/history", response_model=list)
def get_chat_history():
    """GET /api/chatbot/history - Retrieve user conversation history."""
    return ChatbotService.get_chat_history(user_id="00000000-0000-0000-0000-000000000000")
