import pytest
import datetime
from app.services.alert_rules import AlertEngine
from app.services.climate_service import ClimateService
from app.services.notification_service import NotificationService

def test_ambient_temperature_evaluation():
    # Safe range (18 - 28 C) -> ALL GOOD / green
    safe_eval = AlertEngine.evaluate_numeric_sensor("ambient_temperature", 24.5)
    assert safe_eval["status"] == "ALL GOOD"
    assert safe_eval["color"] == "green"

    # Moderate range (28 - 35 C) -> MODERATE / blue
    mod_eval = AlertEngine.evaluate_numeric_sensor("ambient_temperature", 31.0)
    assert mod_eval["status"] == "MODERATE"
    assert mod_eval["color"] == "blue"

    # Alert threshold (> 35 C) -> ALERT / red
    alert_eval = AlertEngine.evaluate_numeric_sensor("ambient_temperature", 38.2)
    assert alert_eval["status"] == "ALERT"
    assert alert_eval["color"] == "red"

    # Missing / offline -> NO DATA / grey (NEVER GREEN!)
    offline_eval = AlertEngine.evaluate_numeric_sensor("ambient_temperature", None, is_offline=True)
    assert offline_eval["status"] == "NO DATA"
    assert offline_eval["color"] == "grey"

def test_soil_moisture_and_condition_evaluation():
    # Depleted soil moisture (< 25%) -> ALERT
    dry_eval = AlertEngine.evaluate_numeric_sensor("soil_moisture", 18.0)
    assert dry_eval["status"] == "ALERT"
    assert dry_eval["color"] == "red"

    # Moderate monitoring range (25 - 40%) -> MODERATE
    mod_soil = AlertEngine.evaluate_numeric_sensor("soil_moisture", 32.0)
    assert mod_soil["status"] == "MODERATE"
    assert mod_soil["color"] == "blue"

    # Optimal moist range (40 - 70%) -> ALL GOOD
    opt_soil = AlertEngine.evaluate_numeric_sensor("soil_moisture", 55.0)
    assert opt_soil["status"] == "ALL GOOD"
    assert opt_soil["color"] == "green"

    # Soil condition derivation
    assert AlertEngine.evaluate_soil_condition(18.0)["display_value"] == "Dry"
    assert AlertEngine.evaluate_soil_condition(18.0)["status"] == "ALERT"
    assert AlertEngine.evaluate_soil_condition(32.0)["display_value"] == "Moderate"
    assert AlertEngine.evaluate_soil_condition(32.0)["status"] == "MODERATE"
    assert AlertEngine.evaluate_soil_condition(55.0)["display_value"] == "Moist"
    assert AlertEngine.evaluate_soil_condition(55.0)["status"] == "ALL GOOD"
    assert AlertEngine.evaluate_soil_condition(None, is_offline=True)["status"] == "NO DATA"

def test_irrigation_advisory_evaluation():
    # Dry -> Recommended / ALERT
    assert AlertEngine.evaluate_irrigation_advisory(18.0)["display_value"] == "Recommended"
    assert AlertEngine.evaluate_irrigation_advisory(18.0)["status"] == "ALERT"

    # Moderate -> Monitor / MODERATE
    assert AlertEngine.evaluate_irrigation_advisory(32.0)["display_value"] == "Monitor"
    assert AlertEngine.evaluate_irrigation_advisory(32.0)["status"] == "MODERATE"

    # Optimal -> Not Required / ALL GOOD
    assert AlertEngine.evaluate_irrigation_advisory(55.0)["display_value"] == "Not Required"
    assert AlertEngine.evaluate_irrigation_advisory(55.0)["status"] == "ALL GOOD"

    # Rain override -> Not Required
    assert AlertEngine.evaluate_irrigation_advisory(18.0, is_rain=True)["display_value"] == "Not Required"

    # Missing -> NO DATA
    assert AlertEngine.evaluate_irrigation_advisory(None, is_offline=True)["status"] == "NO DATA"

def test_full_suite_evaluation_and_deduplication():
    # First payload with high temp
    payload1 = {
        "bme280_temperature": 38.5,
        "bme280_humidity": 55.0,
        "bme280_pressure": 1012.0,
        "bh1750_illuminance": 1200.0,
        "yl83_rain_detected": False,
        "soil_moisture_percent": 45.0,
        "ds18b20_temperature": 24.0,
    }
    res1 = AlertEngine.evaluate_full_telemetry(payload1)
    assert res1["counts"]["active_alerts"] >= 1
    assert any(c["key"] == "ambient_temperature" and c["status"] == "ALERT" for c in res1["cards"])
    
    # Check notification generated
    temp_notifs = [n for n in res1["new_notifications"] if n["sensor_key"] == "ambient_temperature"]
    assert len(temp_notifs) == 1
    assert "[ALERT]" in temp_notifs[0]["message"]

    # Second identical payload -> Deduplication must prevent duplicate notification
    res2 = AlertEngine.evaluate_full_telemetry(payload1)
    temp_notifs2 = [n for n in res2["new_notifications"] if n["sensor_key"] == "ambient_temperature"]
    assert len(temp_notifs2) == 0  # No duplicate alert!

    # Return to normal -> should generate resolved notification
    payload_normal = dict(payload1)
    payload_normal["bme280_temperature"] = 24.0
    res3 = AlertEngine.evaluate_full_telemetry(payload_normal)
    resolved_notifs = [n for n in res3["new_notifications"] if n["sensor_key"] == "ambient_temperature"]
    assert len(resolved_notifs) == 1
    assert resolved_notifs[0]["is_resolved"] is True
    assert "[ALL GOOD]" in resolved_notifs[0]["message"]

def test_climate_summary_period_calculations():
    # Test summary for 24h, 7d, 30d
    summary_24h = ClimateService.get_climate_summary(period="24h")
    assert summary_24h["period"] == "24h"
    assert "max_temp" in summary_24h
    assert "min_temp" in summary_24h
    assert "moderate_range" in summary_24h
    assert summary_24h["moderate_range"]["unit"] == "°C"
    assert "temperature_status" in summary_24h
    assert summary_24h["temperature_status"] in ["ALL GOOD", "MODERATE", "ALERT", "NO DATA"]

    summary_7d = ClimateService.get_climate_summary(period="7d")
    assert summary_7d["period"] == "7d"

    summary_30d = ClimateService.get_climate_summary(period="30d")
    assert summary_30d["period"] == "30d"

def test_notification_service_active_summary_and_dismiss():
    summary = NotificationService.get_active_summary()
    assert "active_alerts_count" in summary
    assert "top_alert" in summary
    assert "notifications" in summary

    # Test dismiss
    if summary["notifications"]:
        first_id = summary["notifications"][0]["id"]
        res_dismiss = NotificationService.dismiss(first_id)
        assert res_dismiss["is_dismissed"] is True
        active_after = NotificationService.get_notifications(include_dismissed=False)
        assert not any(n["id"] == first_id for n in active_after)
