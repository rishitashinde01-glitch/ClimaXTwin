import datetime
from sqlalchemy import Column, String, DateTime, ForeignKey
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import relationship
import uuid
from app.database.database import Base

class ChatMessage(Base):
    __tablename__ = "chat_messages"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    sender = Column(String(50), nullable=False)  # 'user', 'assistant'
    message = Column(String(4000), nullable=False)
    context_data = Column(JSONB, nullable=True)  # Telemetry context injected to Gemini prompt
    timestamp = Column(DateTime(timezone=True), default=datetime.datetime.utcnow, index=True)

    # Relationships
    user = relationship("User", back_populates="chat_messages")
