from fastapi import APIRouter
from app.schemas.chatbot import ChatMessageCreate
from app.services.chatbot_service import ChatbotService

router = APIRouter()

@router.post("/message", response_model=dict)
def send_chat_message(msg: ChatMessageCreate):
    """POST /api/chatbot/message - Send prompt to Gemini AI chatbot with injected climate context."""
    return ChatbotService.process_chat_message(user_message=msg.message, user_id="00000000-0000-0000-0000-000000000000")

@router.get("/history", response_model=list)
def get_chat_history():
    """GET /api/chatbot/history - Retrieve user conversation history."""
    return ChatbotService.get_chat_history(user_id="00000000-0000-0000-0000-000000000000")
