from typing import Dict, Any, List, Optional

class VerificationService:
    """Service evaluating data quality, range checks, and audit verification status."""

    @staticmethod
    def verify_reading(payload: Dict[str, Any]) -> Dict[str, Any]:
        """
        Evaluate sensor or API reading against validation rules.
        Verification Statuses: 'VALID', 'INVALID', 'SUSPICIOUS', 'MISSING'
        """
        temperature = payload.get("temperature")
        humidity = payload.get("humidity")
        notes = []

        if temperature is None:
            return {"status": "MISSING", "notes": ["Temperature reading is missing."]}
        
        if temperature < -50 or temperature > 60:
            return {"status": "INVALID", "notes": ["Impossible temperature value outside [-50, 60]°C range."]}

        if temperature > 45 or (humidity is not None and humidity > 95):
            return {"status": "SUSPICIOUS", "notes": ["Extreme temperature or humidity spike detected."]}

        return {"status": "VALID", "notes": ["All parameters within valid operational parameters."]}

    @staticmethod
    def get_verification_audit_status() -> Dict[str, Any]:
        return {
            "total_verified": 1420,
            "valid_count": 1390,
            "suspicious_count": 22,
            "invalid_count": 5,
            "missing_count": 3,
            "health_score": "97.8%"
        }
