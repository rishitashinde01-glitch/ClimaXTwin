import datetime
from typing import Dict, Any, List
from app.database.database import SessionLocal
from app.models.sensor import SensorReading
from app.ml.predict_anomaly import ClimatePredictionEngine

class PredictionService:
    """Service wrapping Machine Learning time-series prediction models and anomaly detection."""

    @staticmethod
    def get_predictions() -> Dict[str, Any]:
        """Fetch ML time-series predictions generated from DB sensor history."""
        db = SessionLocal()
        try:
            readings_raw = db.query(SensorReading).order_by(SensorReading.timestamp.desc()).limit(50).all()
            history = [
                {
                    "temperature": r.temperature,
                    "humidity": r.humidity,
                    "rainfall": r.rainfall_rate,
                    "pm25": r.air_quality_pm25,
                    "timestamp": r.timestamp.isoformat() if r.timestamp else None
                }
                for r in reversed(readings_raw)
            ]
        except Exception:
            history = []
        finally:
            db.close()

        ml_output = ClimatePredictionEngine.predict_future_metrics(history)

        return {
            "timestamp": datetime.datetime.utcnow().isoformat() + "Z",
            "model_used": "Ensemble ML (LSTM + Prophet + XGBoost Anomaly Engine)",
            "prediction_period": "48 Hours",
            "confidence_score": round(1.0 - (ml_output.get("anomaly_probability", 0.1) * 0.3), 2),
            "peak_temp_forecast": ml_output.get("predicted_peak_temp", 31.5),
            "precipitation_probability": ml_output.get("precipitation_probability", 25),
            "risk_level": ml_output.get("risk_level", "LOW"),
            "anomaly_probability": ml_output.get("anomaly_probability", 0.1),
            "forecast_trajectory": ml_output.get("forecast_trajectory", []),
            "history_sample": history[-6:] if history else []
        }

    @staticmethod
    def run_prediction_job() -> Dict[str, Any]:
        """Trigger ML forecasting and anomaly detection model inference job."""
        results = PredictionService.get_predictions()
        return {
            "job_id": f"job_ml_{int(datetime.datetime.utcnow().timestamp())}",
            "status": "completed",
            "timestamp": results["timestamp"],
            "model": results["model_used"],
            "risk_level": results["risk_level"],
            "confidence_score": results["confidence_score"]
        }
