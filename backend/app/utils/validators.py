def validate_temperature_range(value: float) -> bool:
    """Check if temperature is within plausible physical limits (-50°C to 60°C)."""
    return -50.0 <= value <= 60.0

def validate_humidity_range(value: float) -> bool:
    """Check if relative humidity is within [0%, 100%]."""
    return 0.0 <= value <= 100.0

def validate_latitude(lat: float) -> bool:
    """Check if latitude is within [-90.0, 90.0]."""
    return -90.0 <= lat <= 90.0

def validate_longitude(lon: float) -> bool:
    """Check if longitude is within [-180.0, 180.0]."""
    return -180.0 <= lon <= 180.0
