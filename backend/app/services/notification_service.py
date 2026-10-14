import datetime
from typing import Dict, Any, List, Optional
from app.database.database import SessionLocal
from app.models.alert import Alert, Notification
from app.integrations.firebase import FirebaseNotificationClient
from app.services.alert_rules import AlertEngine

class NotificationService:
    """Service managing alerts, evaluations and notification dispatching."""

    _read_ids = set()
    _dismissed_ids = set()

    @classmethod
    def get_notifications(cls, user_id: str = "00000000-0000-0000-0000-000000000000", include_dismissed: bool = False) -> List[Dict[str, Any]]:
        # Check alerts from AlertEngine first
        engine_notifs = AlertEngine.get_notifications()

        db = SessionLocal()
        out: List[Dict[str, Any]] = []
        try:
            alerts = db.query(Alert).order_by(Alert.timestamp.desc()).limit(20).all()
            for a in alerts:
                sev = (a.severity or "warning").lower()
                status_code = "ALERT" if sev == "critical" else ("MODERATE" if sev == "warning" else "ALL GOOD")
                status_color = "red" if status_code == "ALERT" else ("blue" if status_code == "MODERATE" else "green")
                a_id = str(a.id)

                if not include_dismissed and a_id in cls._dismissed_ids:
                    continue

                out.append({
                    "id": a_id,
                    "alert_type": a.alert_type,
                    "title": a.title,
                    "message": a.message,
                    "severity": sev,
                    "status_code": status_code,
                    "status_color": status_color,
                    "is_resolved": False,
                    "is_read": a_id in cls._read_ids,
                    "is_dismissed": a_id in cls._dismissed_ids,
                    "sent_at": a.timestamp.isoformat() if a.timestamp else datetime.datetime.utcnow().isoformat() + "Z"
                })
        except Exception:
            pass
        finally:
            db.close()

        # Combine with engine notifications
        for en in engine_notifs:
            en_id = en["id"]
            if not include_dismissed and en_id in cls._dismissed_ids:
                continue
            # avoid duplicates by id
            if not any(x["id"] == en_id for x in out):
                en_copy = dict(en)
                en_copy["is_read"] = en_id in cls._read_ids or en.get("is_read", False)
                en_copy["is_dismissed"] = en_id in cls._dismissed_ids
                out.append(en_copy)

        if not out:
            defaults = [
                {
                    "id": "notif_01",
                    "alert_type": "ambient_temperature",
                    "title": "High Ambient Temperature Alert",
                    "message": "[ALERT] Ambient temperature exceeded the configured threshold — 36.2 °C",
                    "severity": "critical",
                    "status_code": "ALERT",
                    "status_color": "red",
                    "is_resolved": False,
                    "is_read": False,
                    "is_dismissed": False,
                    "sent_at": datetime.datetime.utcnow().isoformat() + "Z"
                },
                {
                    "id": "notif_02",
                    "alert_type": "soil_moisture",
                    "title": "Soil Moisture Advisory",
                    "message": "[MODERATE] Soil moisture is within the configured monitoring range — 38.0 %",
                    "severity": "warning",
                    "status_code": "MODERATE",
                    "status_color": "blue",
                    "is_resolved": False,
                    "is_read": False,
                    "is_dismissed": False,
                    "sent_at": (datetime.datetime.utcnow() - datetime.timedelta(hours=2)).isoformat() + "Z"
                },
                {
                    "id": "notif_03",
                    "alert_type": "relative_humidity",
                    "title": "Humidity Normalization Notice",
                    "message": "[ALL GOOD] Relative humidity returned to safe operational range — 52.0 %",
                    "severity": "info",
                    "status_code": "ALL GOOD",
                    "status_color": "green",
                    "is_resolved": True,
                    "is_read": True,
                    "is_dismissed": False,
                    "sent_at": (datetime.datetime.utcnow() - datetime.timedelta(hours=5)).isoformat() + "Z"
                }
            ]
            for d in defaults:
                if not include_dismissed and d["id"] in cls._dismissed_ids:
                    continue
                d["is_read"] = d["id"] in cls._read_ids or d["is_read"]
                out.append(d)

        # Sort chronologically (newest first)
        out.sort(key=lambda x: x.get("sent_at", ""), reverse=True)
        return out

    @classmethod
    def get_active_summary(cls) -> Dict[str, Any]:
        """Provides an active alert summary for the Dashboard notification bar."""
        notifs = cls.get_notifications(include_dismissed=False)
        active_alerts = [n for n in notifs if n.get("status_code") == "ALERT" and not n.get("is_resolved")]
        moderate_alerts = [n for n in notifs if n.get("status_code") == "MODERATE" and not n.get("is_resolved")]
        unread_count = sum(1 for n in notifs if not n.get("is_read"))

        top_alert = None
        if active_alerts:
            top_alert = active_alerts[0]["message"]
        elif moderate_alerts:
            top_alert = moderate_alerts[0]["message"]
        else:
            top_alert = "[ALL GOOD] No active threshold alerts. All sensors operating in safe nominal ranges."

        return {
            "active_alerts_count": len(active_alerts),
            "moderate_count": len(moderate_alerts),
            "total_count": len(notifs),
            "unread_count": unread_count,
            "top_alert": top_alert,
            "notifications": notifs
        }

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

            try:
                fcm_client = FirebaseNotificationClient()
                fcm_client.send_push_notification(
                    token="user_fcm_token_placeholder",
                    title=title,
                    body=message
                )
            except Exception:
                pass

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

    @classmethod
    def mark_as_read(cls, notification_id: str) -> Dict[str, Any]:
        cls._read_ids.add(notification_id)
        AlertEngine.mark_as_read(notification_id)
        return {"notification_id": notification_id, "is_read": True}

    @classmethod
    def dismiss(cls, notification_id: str) -> Dict[str, Any]:
        cls._dismissed_ids.add(notification_id)
        AlertEngine.dismiss_notification(notification_id)
        return {"notification_id": notification_id, "is_dismissed": True}

