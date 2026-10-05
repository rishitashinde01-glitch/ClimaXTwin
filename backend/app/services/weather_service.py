from typing import Dict, Any, List
from app.integrations.openweather import OpenWeatherClient
from app.integrations.nasa import NASAPowerClient

class WeatherService:
    """Service wrapping OpenWeather & NASA POWER external integrations."""

    @staticmethod
    async def get_current_weather(lat: float = 28.6139, lon: float = 77.2090) -> Dict[str, Any]:
        client = OpenWeatherClient()
        return await client.get_current_weather(lat, lon)

    @staticmethod
    async def get_nasa_climate_data(lat: float = 28.6139, lon: float = 77.2090, start: str = "20260101", end: str = "20260105") -> Dict[str, Any]:
        client = NASAPowerClient()
        return await client.get_daily_climate_data(lat, lon, start, end)

    @staticmethod
    async def get_weather_forecast(lat: float = 28.6139, lon: float = 77.2090) -> List[Dict[str, Any]]:
        return [
            {"day": "Today", "temp_max": 30.0, "temp_min": 22.0, "condition": "Clear"},
            {"day": "Tomorrow", "temp_max": 31.5, "temp_min": 23.0, "condition": "Partly Cloudy"},
            {"day": "Day 3", "temp_max": 29.0, "temp_min": 21.0, "condition": "Rain Showers"}
        ]
