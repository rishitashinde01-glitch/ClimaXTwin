from typing import Dict, Any
from app.integrations.nasa import NASAPowerClient

class NASAService:
    """Service wrapping NASA POWER climate data API integration."""

    @staticmethod
    async def get_nasa_climate_data(lat: float, lon: float, start_date: str, end_date: str) -> Dict[str, Any]:
        client = NASAPowerClient()
        return await client.get_daily_climate_data(lat, lon, start_date, end_date)
