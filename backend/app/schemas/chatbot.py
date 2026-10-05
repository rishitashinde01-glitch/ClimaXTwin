from pydantic import BaseModel
from typing import Optional, Dict, Any
from uuid import UUID
from datetime import datetime

class ChatMessageCreate(BaseModel):
    message: str
    location_id: Optional[UUID] = None

class ChatMessageRead(BaseModel):
    id: UUID
    user_id: UUID
    sender: str  # 'user', 'assistant'
    message: str
    context_data: Optional[Dict[str, Any]] = None
    timestamp: datetime

    class Config:
        from_attributes = True
