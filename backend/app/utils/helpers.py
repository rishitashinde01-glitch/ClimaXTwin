from datetime import datetime, timezone

def utc_now() -> datetime:
    """Get current UTC datetime."""
    return datetime.now(timezone.utc)

def format_iso_timestamp(dt: datetime) -> str:
    """Format datetime into ISO 8601 string."""
    return dt.isoformat()
