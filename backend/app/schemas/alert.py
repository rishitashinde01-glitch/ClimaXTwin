from pydantic import BaseModel
from typing import Optional
from uuid import UUID
from datetime import datetime

class AlertRead(BaseModel):
    id: UUID
    alert_type: str
    title: str
    message: str
    severity: str
    timestamp: datetime

    class Config:
        from_attributes = True

class NotificationRead(BaseModel):
    id: UUID
    user_id: UUID
    alert_id: UUID
    is_read: bool
    sent_at: datetime
    alert: Optional[AlertRead] = None

    class Config:
        from_attributes = True
