from fastapi import APIRouter
from app.services.notification_service import NotificationService

router = APIRouter()

@router.get("", response_model=list)
def get_notifications():
    """GET /api/notifications - Retrieve active user alerts & notifications."""
    return NotificationService.get_notifications(user_id="00000000-0000-0000-0000-000000000000")

@router.post("/create", response_model=dict)
def create_alert(alert_type: str, title: str, message: str, severity: str = "warning"):
    """POST /api/notifications/create - Create new climate alert trigger."""
    return NotificationService.create_alert(alert_type, title, message, severity)

@router.patch("/{id}/read", response_model=dict)
def mark_notification_read(id: str):
    """PATCH /api/notifications/{id}/read - Mark alert notification as read."""
    return NotificationService.mark_as_read(id)
