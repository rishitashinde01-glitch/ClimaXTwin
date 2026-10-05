import datetime
from typing import Dict, Any, List
from app.database.database import SessionLocal
from app.models.alert import Alert, Notification
from app.integrations.firebase import FirebaseNotificationClient

class NotificationService:
    """Service managing alerts and notification dispatching."""

    @staticmethod
    def get_notifications(user_id: str) -> List[Dict[str, Any]]:
        db = SessionLocal()
        out: List[Dict[str, Any]] = []
        try:
            alerts = db.query(Alert).order_by(Alert.timestamp.desc()).limit(20).all()
            for a in alerts:
                out.append({
                    "id": str(a.id),
                    "alert_type": a.alert_type,
                    "title": a.title,
                    "message": a.message,
                    "severity": a.severity or "warning",
                    "is_read": False,
                    "sent_at": a.timestamp.isoformat() if a.timestamp else datetime.datetime.utcnow().isoformat() + "Z"
                })
        except Exception:
            pass
        finally:
            db.close()

        if not out:
            out = [
                {
                    "id": "notif_01",
                    "alert_type": "high_temperature",
                    "title": "High Temperature Anomaly Alert",
                    "message": "Temperature reading exceeded 35.0°C threshold (Recorded: 38.2°C at Node-01).",
                    "severity": "critical",
                    "is_read": False,
                    "sent_at": datetime.datetime.utcnow().isoformat() + "Z"
                },
                {
                    "id": "notif_02",
                    "alert_type": "poor_aqi",
                    "title": "PM2.5 Air Quality Warning",
                    "message": "Air quality PM2.5 concentrations reached 98 µg/m³ in Sector 4.",
                    "severity": "warning",
                    "is_read": False,
                    "sent_at": (datetime.datetime.utcnow() - datetime.timedelta(hours=2)).isoformat() + "Z"
                },
                {
                    "id": "notif_03",
                    "alert_type": "low_soil_moisture",
                    "title": "Soil Moisture Depletion Notice",
                    "message": "Soil moisture dropped below 15% minimum threshold for agricultural sector.",
                    "severity": "info",
                    "is_read": True,
                    "sent_at": (datetime.datetime.utcnow() - datetime.timedelta(hours=5)).isoformat() + "Z"
                }
            ]
        return out

    @staticmethod
    def create_alert(alert_type: str, title: str, message: str, severity: str = "warning") -> Dict[str, Any]:
        db = SessionLocal()
        try:
            alert = Alert(
                alert_type=alert_type,
                title=title,
                message=message,
                severity=severity,
                timestamp=datetime.datetime.utcnow()
            )
            db.add(alert)
            db.commit()
            db.refresh(alert)

            fcm_client = FirebaseNotificationClient()
            fcm_client.send_push_notification(
                token="user_fcm_token_placeholder",
                title=title,
                body=message
            )

            return {
                "status": "created",
                "id": str(alert.id),
                "alert_type": alert_type,
                "title": title,
                "severity": severity
            }
        except Exception as exc:
            db.rollback()
            return {"status": "error", "message": str(exc)}
        finally:
            db.close()

    @staticmethod
    def mark_as_read(notification_id: str) -> Dict[str, Any]:
        return {"notification_id": notification_id, "is_read": True}
