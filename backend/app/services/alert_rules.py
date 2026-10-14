"""
alert_rules.py — ClimaXTwin Centralized Alert Evaluation & Rules Engine
Evaluates telemetry against configured thresholds for 9 environmental sensor parameters:
1. Ambient Temperature (°C)
2. Relative Humidity (%)
3. Atmospheric Pressure (hPa)
4. Ambient Light (lux)
5. Rain Status (Rain / No Rain / Unknown)
6. Soil Moisture (%)
7. Soil Condition (Dry / Moderate / Moist)
8. Probe Temperature DS18B20 (°C)
9. Irrigation Advisory (Recommended / Monitor / Not Required)

Provides standardized color codes, severity levels, threshold descriptions,
and notification deduplication.
"""

import datetime
from typing import Dict, Any, List, Optional, Tuple

# Default scientifically informed agricultural & microclimate thresholds (configurable)
DEFAULT_THRESHOLDS = {
    "ambient_temperature": {
        "name": "Ambient Temperature",
        "unit": "°C",
        "safe_min": 18.0,
        "safe_max": 28.0,
        "moderate_low_min": 10.0,
        "moderate_low_max": 18.0,
        "moderate_high_min": 28.0,
        "moderate_high_max": 35.0,
        "alert_low": 10.0,
        "alert_high": 35.0,
        "moderate_str": "10.0°C – 18.0°C and 28.0°C – 35.0°C",
        "safe_str": "18.0°C – 28.0°C"
    },
    "relative_humidity": {
        "name": "Relative Humidity",
        "unit": "%",
        "safe_min": 40.0,
        "safe_max": 70.0,
        "moderate_low_min": 30.0,
        "moderate_low_max": 40.0,
        "moderate_high_min": 70.0,
        "moderate_high_max": 80.0,
        "alert_low": 30.0,
        "alert_high": 80.0,
        "moderate_str": "30% – 40% and 70% – 80%",
        "safe_str": "40% – 70%"
    },
    "atmospheric_pressure": {
        "name": "Atmospheric Pressure",
        "unit": "hPa",
        "safe_min": 1005.0,
        "safe_max": 1025.0,
        "moderate_low_min": 995.0,
        "moderate_low_max": 1005.0,
        "moderate_high_min": 1025.0,
        "moderate_high_max": 1035.0,
        "alert_low": 995.0,
        "alert_high": 1035.0,
        "moderate_str": "995 – 1005 hPa and 1025 – 1035 hPa",
        "safe_str": "1005 – 1025 hPa"
    },
    "ambient_light": {
        "name": "Ambient Light",
        "unit": "lux",
        "safe_min": 200.0,
        "safe_max": 25000.0,
        "moderate_low_min": 50.0,
        "moderate_low_max": 200.0,
        "moderate_high_min": 25000.0,
        "moderate_high_max": 50000.0,
        "alert_low": 50.0,
        "alert_high": 50000.0,
        "moderate_str": "50 – 200 lux & 25,000 – 50,000 lux",
        "safe_str": "200 – 25,000 lux"
    },
    "soil_moisture": {
        "name": "Soil Moisture",
        "unit": "%",
        "safe_min": 40.0,
        "safe_max": 70.0,
        "moderate_low_min": 25.0,
        "moderate_low_max": 40.0,
        "moderate_high_min": 70.0,
        "moderate_high_max": 85.0,
        "alert_low": 25.0,
        "alert_high": 85.0,
        "moderate_str": "25% – 40% (Monitoring) & 70% – 85%",
        "safe_str": "40% – 70% (Moist/Optimal)"
    },
    "probe_temperature": {
        "name": "Probe Temperature (DS18B20)",
        "unit": "°C",
        "safe_min": 15.0,
        "safe_max": 26.0,
        "moderate_low_min": 8.0,
        "moderate_low_max": 15.0,
        "moderate_high_min": 26.0,
        "moderate_high_max": 32.0,
        "alert_low": 8.0,
        "alert_high": 32.0,
        "moderate_str": "8.0°C – 15.0°C & 26.0°C – 32.0°C",
        "safe_str": "15.0°C – 26.0°C (Root Zone Optimal)"
    }
}


class AlertEngine:
    """Centralized rules evaluation for all environmental sensors."""

    # In-memory alert state tracking for deduplication: sensor_key -> last_status
    _last_status: Dict[str, str] = {}
    _last_alert_time: Dict[str, datetime.datetime] = {}
    _recent_notifications: List[Dict[str, Any]] = []

    @staticmethod
    def evaluate_numeric_sensor(
        sensor_key: str,
        value: Optional[float],
        is_offline: bool = False
    ) -> Dict[str, Any]:
        """Evaluates a numeric sensor reading against its thresholds."""
        cfg = DEFAULT_THRESHOLDS.get(sensor_key)
        if not cfg:
            return {
                "status": "NO DATA",
                "color": "grey",
                "severity": "offline",
                "reason": "Sensor configuration missing",
                "threshold_str": "N/A"
            }

        unit = cfg["unit"]
        name = cfg["name"]

        if is_offline or value is None:
            return {
                "status": "NO DATA",
                "color": "grey",
                "severity": "offline",
                "reason": f"{name} reading missing, stale or node offline",
                "threshold_str": cfg.get("safe_str", "Configured Safe Range")
            }

        val = float(value)

        # Check ALERT (RED)
        if val > cfg["alert_high"]:
            return {
                "status": "ALERT",
                "color": "red",
                "severity": "critical",
                "reason": f"{name} exceeded high threshold ({val:.1f} {unit} > {cfg['alert_high']:.1f} {unit})",
                "threshold_str": f"> {cfg['alert_high']:.1f} {unit}"
            }
        if val < cfg["alert_low"]:
            return {
                "status": "ALERT",
                "color": "red",
                "severity": "critical",
                "reason": f"{name} dropped below critical threshold ({val:.1f} {unit} < {cfg['alert_low']:.1f} {unit})",
                "threshold_str": f"< {cfg['alert_low']:.1f} {unit}"
            }

        # Check MODERATE (BLUE)
        if (cfg["moderate_high_min"] <= val <= cfg["moderate_high_max"]) or \
           (cfg["moderate_low_min"] <= val < cfg["moderate_low_max"]):
            return {
                "status": "MODERATE",
                "color": "blue",
                "severity": "warning",
                "reason": f"{name} is in moderate monitoring range ({val:.1f} {unit})",
                "threshold_str": cfg["moderate_str"]
            }

        # Check ALL GOOD (GREEN)
        if cfg["safe_min"] <= val <= cfg["safe_max"]:
            return {
                "status": "ALL GOOD",
                "color": "green",
                "severity": "info",
                "reason": f"{name} is within nominal operational range",
                "threshold_str": cfg["safe_str"]
            }

        # Fallback to moderate
        return {
            "status": "MODERATE",
            "color": "blue",
            "severity": "warning",
            "reason": f"{name} requires monitoring ({val:.1f} {unit})",
            "threshold_str": cfg["moderate_str"]
        }

    @staticmethod
    def evaluate_rain_status(
        detected: Optional[bool],
        rain_status: Optional[str] = None,
        is_offline: bool = False
    ) -> Dict[str, Any]:
        """Evaluates rain sensor reading."""
        if is_offline or (detected is None and rain_status is None):
            return {
                "status": "NO DATA",
                "color": "grey",
                "severity": "offline",
                "display_value": "Unknown",
                "reason": "Rain detector offline or not transmitting",
                "threshold_str": "Active Precipitation Detection"
            }

        status_str = (rain_status or "").upper()
        if "HEAVY" in status_str:
            return {
                "status": "ALERT",
                "color": "red",
                "severity": "critical",
                "display_value": "Heavy Rain",
                "reason": "Intense rainfall detected, runoff/inundation hazard",
                "threshold_str": "Heavy Precipitation Detected"
            }
        elif detected is True or "RAIN" in status_str:
            return {
                "status": "MODERATE",
                "color": "blue",
                "severity": "warning",
                "display_value": "Rain Detected",
                "reason": "Active rainfall recorded by sensor",
                "threshold_str": "Precipitation in Progress"
            }
        else:
            return {
                "status": "ALL GOOD",
                "color": "green",
                "severity": "info",
                "display_value": "No Rain",
                "reason": "No precipitation detected on sensor plate",
                "threshold_str": "Clear / Dry Weather"
            }

    @staticmethod
    def evaluate_soil_condition(
        moisture_pct: Optional[float],
        condition_str: Optional[str] = None,
        is_offline: bool = False
    ) -> Dict[str, Any]:
        """Evaluates soil condition derived from capacitive probe readings."""
        if is_offline or (moisture_pct is None and condition_str is None):
            return {
                "status": "NO DATA",
                "color": "grey",
                "severity": "offline",
                "display_value": "Unknown",
                "reason": "Soil probe reading unavailable",
                "threshold_str": "Calibrated Capacitive Range"
            }

        # Calculate from moisture if available
        if moisture_pct is not None:
            val = float(moisture_pct)
            if val < 25.0:
                display = "Dry"
                status = "ALERT"
                color = "red"
                severity = "critical"
                reason = f"Soil moisture critically low ({val:.1f}%), root drought stress"
            elif 25.0 <= val < 40.0:
                display = "Moderate"
                status = "MODERATE"
                color = "blue"
                severity = "warning"
                reason = f"Soil moisture depleting ({val:.1f}%), requires monitoring"
            elif 40.0 <= val <= 75.0:
                display = "Moist"
                status = "ALL GOOD"
                color = "green"
                severity = "info"
                reason = f"Optimal soil moisture ({val:.1f}%)"
            else:
                display = "Waterlogged"
                status = "ALERT"
                color = "red"
                severity = "critical"
                reason = f"Soil saturated ({val:.1f}%), potential root hypoxia"
        else:
            cond = (condition_str or "").capitalize()
            display = cond
            if cond == "Dry":
                status = "ALERT"
                color = "red"
                severity = "critical"
                reason = "Soil dry alert"
            elif cond == "Moderate":
                status = "MODERATE"
                color = "blue"
                severity = "warning"
                reason = "Soil moderate moisture"
            else:
                status = "ALL GOOD"
                color = "green"
                severity = "info"
                reason = "Soil moist and healthy"

        return {
            "status": status,
            "color": color,
            "severity": severity,
            "display_value": display,
            "reason": reason,
            "threshold_str": "Dry (<25%), Moderate (25-40%), Moist (40-75%)"
        }

    @staticmethod
    def evaluate_irrigation_advisory(
        moisture_pct: Optional[float],
        ambient_temp: Optional[float] = None,
        is_rain: Optional[bool] = False,
        is_offline: bool = False
    ) -> Dict[str, Any]:
        """Calculates irrigation advisory based on verified readings and configured thresholds."""
        if is_offline or moisture_pct is None:
            return {
                "status": "NO DATA",
                "color": "grey",
                "severity": "offline",
                "display_value": "No Data",
                "reason": "Insufficient soil moisture data to compute irrigation requirement",
                "threshold_str": "Soil Moisture Threshold"
            }

        m_val = float(moisture_pct)
        # If it is currently raining, irrigation is suppressed
        if is_rain:
            return {
                "status": "ALL GOOD",
                "color": "green",
                "severity": "info",
                "display_value": "Not Required",
                "reason": "Active precipitation detected; automated irrigation suppressed",
                "threshold_str": "Precipitation Override"
            }

        if m_val < 25.0:
            return {
                "status": "ALERT",
                "color": "red",
                "severity": "critical",
                "display_value": "Recommended",
                "reason": f"Soil moisture at {m_val:.1f}% is below replenishment threshold (<25%)",
                "threshold_str": "Moisture < 25%"
            }
        elif 25.0 <= m_val < 40.0:
            # If high temperature accelerates evapotranspiration, recommend monitoring
            high_heat = ambient_temp is not None and ambient_temp > 32.0
            return {
                "status": "MODERATE",
                "color": "blue",
                "severity": "warning",
                "display_value": "Monitor",
                "reason": f"Soil moisture at {m_val:.1f}% approaching refill point" + (" with elevated temperature" if high_heat else ""),
                "threshold_str": "Moisture 25% – 40%"
            }
        else:
            return {
                "status": "ALL GOOD",
                "color": "green",
                "severity": "info",
                "display_value": "Not Required",
                "reason": f"Soil moisture at {m_val:.1f}% is optimal for crop growth",
                "threshold_str": "Moisture 40% – 75%"
            }

    @classmethod
    def evaluate_full_telemetry(
        cls,
        payload: Dict[str, Any],
        is_offline: bool = False
    ) -> Dict[str, Any]:
        """
        Evaluates the 9 primary environmental telemetry channels.
        Produces standardized card outputs and generates deduplicated notifications.
        """
        now_iso = datetime.datetime.utcnow().isoformat() + "Z"

        # 1. Ambient Temp
        amb_temp_val = payload.get("bme280_temperature")
        if amb_temp_val is None:
            amb_temp_val = payload.get("temperature")
        amb_temp = cls.evaluate_numeric_sensor("ambient_temperature", amb_temp_val, is_offline)

        # 2. Relative Humidity
        rel_hum_val = payload.get("bme280_humidity")
        if rel_hum_val is None:
            rel_hum_val = payload.get("humidity")
        rel_hum = cls.evaluate_numeric_sensor("relative_humidity", rel_hum_val, is_offline)

        # 3. Atmospheric Pressure
        atm_press_val = payload.get("bme280_pressure")
        if atm_press_val is None:
            atm_press_val = payload.get("pressure")
        atm_press = cls.evaluate_numeric_sensor("atmospheric_pressure", atm_press_val, is_offline)

        # 4. Ambient Light
        amb_light_val = payload.get("bh1750_illuminance")
        amb_light = cls.evaluate_numeric_sensor("ambient_light", amb_light_val, is_offline)

        # 5. Rain Status
        rain_detected = payload.get("yl83_rain_detected")
        rain_status_raw = payload.get("yl83_rain_status")
        rain_eval = cls.evaluate_rain_status(rain_detected, rain_status_raw, is_offline)

        # 6. Soil Moisture
        soil_m_val = payload.get("soil_moisture_percent")
        if soil_m_val is None:
            soil_m_val = payload.get("soil_moisture")
        soil_m = cls.evaluate_numeric_sensor("soil_moisture", soil_m_val, is_offline)

        # 7. Soil Condition
        soil_cond_str = payload.get("soil_condition")
        soil_cond = cls.evaluate_soil_condition(soil_m_val, soil_cond_str, is_offline)

        # 8. Probe Temp
        probe_temp_val = payload.get("ds18b20_temperature")
        probe_temp = cls.evaluate_numeric_sensor("probe_temperature", probe_temp_val, is_offline)

        # 9. Irrigation Advisory
        irrig = cls.evaluate_irrigation_advisory(soil_m_val, amb_temp_val, bool(rain_detected), is_offline)

        cards = [
            {
                "key": "ambient_temperature",
                "title": "Ambient Temperature",
                "icon": "🌡️",
                "value": f"{amb_temp_val:.1f}" if amb_temp_val is not None else None,
                "unit": "°C",
                "status": amb_temp["status"],
                "color": amb_temp["color"],
                "severity": amb_temp["severity"],
                "reason": amb_temp["reason"],
                "threshold": amb_temp["threshold_str"],
                "timestamp": now_iso
            },
            {
                "key": "relative_humidity",
                "title": "Relative Humidity",
                "icon": "💧",
                "value": f"{rel_hum_val:.1f}" if rel_hum_val is not None else None,
                "unit": "%",
                "status": rel_hum["status"],
                "color": rel_hum["color"],
                "severity": rel_hum["severity"],
                "reason": rel_hum["reason"],
                "threshold": rel_hum["threshold_str"],
                "timestamp": now_iso
            },
            {
                "key": "atmospheric_pressure",
                "title": "Atmospheric Pressure",
                "icon": "🧪",
                "value": f"{atm_press_val:.1f}" if atm_press_val is not None else None,
                "unit": "hPa",
                "status": atm_press["status"],
                "color": atm_press["color"],
                "severity": atm_press["severity"],
                "reason": atm_press["reason"],
                "threshold": atm_press["threshold_str"],
                "timestamp": now_iso
            },
            {
                "key": "ambient_light",
                "title": "Ambient Light",
                "icon": "☀️",
                "value": f"{amb_light_val:.0f}" if amb_light_val is not None else None,
                "unit": "lux",
                "status": amb_light["status"],
                "color": amb_light["color"],
                "severity": amb_light["severity"],
                "reason": amb_light["reason"],
                "threshold": amb_light["threshold_str"],
                "timestamp": now_iso
            },
            {
                "key": "rain_status",
                "title": "Rain Status",
                "icon": "🌧️",
                "value": rain_eval["display_value"],
                "unit": "",
                "status": rain_eval["status"],
                "color": rain_eval["color"],
                "severity": rain_eval["severity"],
                "reason": rain_eval["reason"],
                "threshold": rain_eval["threshold_str"],
                "timestamp": now_iso
            },
            {
                "key": "soil_moisture",
                "title": "Soil Moisture",
                "icon": "🌱",
                "value": f"{soil_m_val:.1f}" if soil_m_val is not None else None,
                "unit": "%",
                "status": soil_m["status"],
                "color": soil_m["color"],
                "severity": soil_m["severity"],
                "reason": soil_m["reason"],
                "threshold": soil_m["threshold_str"],
                "timestamp": now_iso
            },
            {
                "key": "soil_condition",
                "title": "Soil Condition",
                "icon": "🪵",
                "value": soil_cond["display_value"],
                "unit": "",
                "status": soil_cond["status"],
                "color": soil_cond["color"],
                "severity": soil_cond["severity"],
                "reason": soil_cond["reason"],
                "threshold": soil_cond["threshold_str"],
                "timestamp": now_iso
            },
            {
                "key": "probe_temperature",
                "title": "Probe Temperature (DS18B20)",
                "icon": "🌡️",
                "value": f"{probe_temp_val:.1f}" if probe_temp_val is not None else None,
                "unit": "°C",
                "status": probe_temp["status"],
                "color": probe_temp["color"],
                "severity": probe_temp["severity"],
                "reason": probe_temp["reason"],
                "threshold": probe_temp["threshold_str"],
                "timestamp": now_iso
            },
            {
                "key": "irrigation_advisory",
                "title": "Irrigation Advisory",
                "icon": "🚰",
                "value": irrig["display_value"],
                "unit": "",
                "status": irrig["status"],
                "color": irrig["color"],
                "severity": irrig["severity"],
                "reason": irrig["reason"],
                "threshold": irrig["threshold_str"],
                "timestamp": now_iso
            }
        ]

        # Calculate counts
        alert_count = sum(1 for c in cards if c["status"] == "ALERT")
        moderate_count = sum(1 for c in cards if c["status"] == "MODERATE")
        good_count = sum(1 for c in cards if c["status"] == "ALL GOOD")
        no_data_count = sum(1 for c in cards if c["status"] == "NO DATA")

        # Top alert selection
        top_alert = None
        for c in cards:
            if c["status"] == "ALERT":
                top_alert = f"[{c['status']}] {c['title']} exceeded threshold — {c['value']} {c['unit']}".strip()
                break
        if not top_alert:
            for c in cards:
                if c["status"] == "MODERATE":
                    top_alert = f"[{c['status']}] {c['title']} is within monitoring range — {c['value']} {c['unit']}".strip()
                    break
        if not top_alert:
            if no_data_count == len(cards):
                top_alert = "[NO DATA] Sensors are currently offline or awaiting telemetry."
            else:
                top_alert = "[ALL GOOD] All environmental sensors operating within nominal safe ranges."

        # Deduplication & Notification Generation
        new_notifications = []
        for card in cards:
            s_key = card["key"]
            curr_status = card["status"]
            prev_status = cls._last_status.get(s_key)

            if curr_status != prev_status:
                cls._last_status[s_key] = curr_status
                cls._last_alert_time[s_key] = datetime.datetime.utcnow()

                if curr_status == "ALERT":
                    msg = f"[{curr_status}] {card['title']} exceeded the configured threshold — {card['value']} {card['unit']}".strip()
                    new_notif = {
                        "id": f"notif_{s_key}_{int(datetime.datetime.utcnow().timestamp())}",
                        "alert_type": s_key,
                        "title": f"{card['title']} Threshold Alert",
                        "message": msg,
                        "status_code": "ALERT",
                        "status_color": "red",
                        "severity": "critical",
                        "is_resolved": False,
                        "is_read": False,
                        "sensor_key": s_key,
                        "measured_value": card["value"],
                        "threshold": card["threshold"],
                        "unit": card["unit"],
                        "sent_at": now_iso
                    }
                    new_notifications.append(new_notif)
                    cls._recent_notifications.insert(0, new_notif)
                elif curr_status == "MODERATE":
                    msg = f"[{curr_status}] {card['title']} is within the configured monitoring range — {card['value']} {card['unit']}".strip()
                    new_notif = {
                        "id": f"notif_{s_key}_{int(datetime.datetime.utcnow().timestamp())}",
                        "alert_type": s_key,
                        "title": f"{card['title']} Moderate Advisory",
                        "message": msg,
                        "status_code": "MODERATE",
                        "status_color": "blue",
                        "severity": "warning",
                        "is_resolved": False,
                        "is_read": False,
                        "sensor_key": s_key,
                        "measured_value": card["value"],
                        "threshold": card["threshold"],
                        "unit": card["unit"],
                        "sent_at": now_iso
                    }
                    new_notifications.append(new_notif)
                    cls._recent_notifications.insert(0, new_notif)
                elif curr_status == "ALL GOOD" and prev_status in ["ALERT", "MODERATE"]:
                    msg = f"[ALL GOOD] {card['title']} returned to nominal safe range — {card['value']} {card['unit']}".strip()
                    new_notif = {
                        "id": f"notif_{s_key}_{int(datetime.datetime.utcnow().timestamp())}",
                        "alert_type": s_key,
                        "title": f"{card['title']} Alert Resolved",
                        "message": msg,
                        "status_code": "ALL GOOD",
                        "status_color": "green",
                        "severity": "info",
                        "is_resolved": True,
                        "is_read": False,
                        "sensor_key": s_key,
                        "measured_value": card["value"],
                        "threshold": card["threshold"],
                        "unit": card["unit"],
                        "sent_at": now_iso
                    }
                    new_notifications.append(new_notif)
                    cls._recent_notifications.insert(0, new_notif)

        # Keep max 50 recent notifications
        cls._recent_notifications = cls._recent_notifications[:50]

        return {
            "cards": cards,
            "counts": {
                "active_alerts": alert_count,
                "moderate": moderate_count,
                "all_good": good_count,
                "no_data": no_data_count,
                "total": len(cards)
            },
            "top_alert": top_alert,
            "new_notifications": new_notifications,
            "recent_notifications": cls._recent_notifications
        }

    @classmethod
    def get_notifications(cls) -> List[Dict[str, Any]]:
        """Returns the current list of generated notifications."""
        return cls._recent_notifications

    @classmethod
    def mark_as_read(cls, notif_id: str) -> bool:
        """Marks a notification as read."""
        for n in cls._recent_notifications:
            if n["id"] == notif_id:
                n["is_read"] = True
                return True
        return False

    @classmethod
    def dismiss_notification(cls, notif_id: str) -> bool:
        """Dismisses a notification from the active view."""
        for n in cls._recent_notifications:
            if n["id"] == notif_id:
                n["is_dismissed"] = True
                return True
        return False
