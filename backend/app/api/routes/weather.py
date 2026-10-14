from typing import Optional
from fastapi import APIRouter
from app.services.weather_service import WeatherService

router = APIRouter()

@router.get("/current", response_model=dict)
async def get_current_weather(lat: float = 28.6139, lon: float = 77.2090):
    """GET /api/weather/current - OpenWeather real-time metrics."""
    return await WeatherService.get_current_weather(lat, lon)

@router.get("/nasa", response_model=dict)
async def get_nasa_climate_data(
    lat: float = 28.6139,
    lon: float = 77.2090,
    start: str = "20260101",
    end: str = "20260105",
    city: Optional[str] = None,
    region: Optional[str] = None
):
    """GET /api/weather/nasa - NASA POWER satellite daily telemetry."""
    return await WeatherService.get_nasa_climate_data(lat, lon, start, end, city, region)

@router.get("/forecast", response_model=list)
async def get_weather_forecast(lat: float = 28.6139, lon: float = 77.2090):
    """GET /api/weather/forecast - Multi-day weather forecast."""
    return await WeatherService.get_weather_forecast(lat, lon)
