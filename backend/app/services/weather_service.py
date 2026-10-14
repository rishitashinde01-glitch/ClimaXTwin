import time
import logging
from typing import Dict, Any, List, Optional
from app.integrations.openweather import OpenWeatherClient
from app.integrations.nasa.client import NASAPowerClient, NASA_EXTENDED_PARAMETERS

logger = logging.getLogger("climaxtwin.weather_service")

class WeatherService:
    """Service wrapping OpenWeather & NASA POWER external integrations with intelligent caching."""

    # In-memory cache for NASA responses: key -> {"data": data, "timestamp": timestamp}
    _nasa_cache: Dict[str, Dict[str, Any]] = {}
    _nasa_cache_ttl: int = 3600  # 1 hour TTL

    @staticmethod
    async def get_current_weather(lat: float = 28.6139, lon: float = 77.2090) -> Dict[str, Any]:
        client = OpenWeatherClient()
        return await client.get_current_weather(lat, lon)

    @staticmethod
    async def get_nasa_climate_data(
        lat: float = 28.6139,
        lon: float = 77.2090,
        start: str = "20260101",
        end: str = "20260105",
        city: Optional[str] = None,
        region: Optional[str] = None
    ) -> Dict[str, Any]:
        """
        Fetch daily meteorological telemetry from official NASA POWER API.
        Includes parameter aliasing (T2M -> temperature, etc.), extended indicators
        (surface pressure PS, solar irradiance ALLSKY_SFC_SW_DWN), and in-memory TTL caching.
        """
        clean_lat = round(lat, 4)
        clean_lon = round(lon, 4)
        clean_start = start.replace("-", "").strip()
        clean_end = end.replace("-", "").strip()

        cache_key = f"{clean_lat}:{clean_lon}:{clean_start}:{clean_end}"
        now = time.time()

        if cache_key in WeatherService._nasa_cache:
            cached_entry = WeatherService._nasa_cache[cache_key]
            if now - cached_entry["timestamp"] < WeatherService._nasa_cache_ttl:
                logger.info(f"Serving NASA POWER data from in-memory cache for key: {cache_key}")
                data_copy = dict(cached_entry["data"])
                if city:
                    data_copy["city"] = city
                if region:
                    data_copy["state_or_region"] = region
                return data_copy

        client = NASAPowerClient()
        try:
            res = await client.fetch_daily_power_data(
                lat=clean_lat,
                lon=clean_lon,
                start=clean_start,
                end=clean_end,
                parameters=NASA_EXTENDED_PARAMETERS
            )

            # Pivot observations into date-indexed series for frontend charts
            series_map: Dict[str, Dict[str, Any]] = {}
            for obs in res.get("observations", []):
                d = obs["observation_date"]
                if d not in series_map:
                    series_map[d] = {"date": d}

                param = obs["parameter"]
                val = obs["value"]
                # Store official raw code
                series_map[d][param] = val

                # Store user-friendly semantic aliases
                if param == "T2M":
                    series_map[d]["temperature"] = val
                elif param == "RH2M":
                    series_map[d]["humidity"] = val
                elif param == "PRECTOTCORR":
                    series_map[d]["precipitation"] = val
                elif param == "WS10M":
                    series_map[d]["wind"] = val
                elif param == "PS":
                    series_map[d]["pressure"] = val
                elif param == "ALLSKY_SFC_SW_DWN":
                    series_map[d]["solar_radiation"] = val

            series_list = [series_map[k] for k in sorted(series_map.keys())]

            response_data = {
                "status": "success",
                "source": "NASA POWER Daily API (Community AG, MERRA-2 & GEOS Reanalysis)",
                "data_type": "historical_reanalysis_observation",
                "is_historical": True,
                "city": city or "Custom Location",
                "state_or_region": region or ("Eastern Maharashtra" if "Maharashtra" in (region or "") else "Target Location"),
                "latitude": clean_lat,
                "longitude": clean_lon,
                "start_date": clean_start,
                "end_date": clean_end,
                "parameters_metadata": NASA_EXTENDED_PARAMETERS,
                "total_days": len(series_list),
                "series": series_list
            }

            # Cache the successful payload
            WeatherService._nasa_cache[cache_key] = {
                "data": response_data,
                "timestamp": now
            }
            return response_data

        except Exception as exc:
            logger.error(f"Failed to fetch NASA POWER data for ({clean_lat}, {clean_lon}): {exc}", exc_info=True)
            return {
                "status": "error",
                "error": str(exc),
                "source": "NASA POWER Daily API (Community AG)",
                "data_type": "historical_reanalysis_observation",
                "city": city,
                "state_or_region": region,
                "latitude": clean_lat,
                "longitude": clean_lon,
                "series": []
            }

    @staticmethod
    async def get_weather_forecast(lat: float = 28.6139, lon: float = 77.2090) -> List[Dict[str, Any]]:
        return [
            {"day": "Today", "temp_max": 30.0, "temp_min": 22.0, "condition": "Clear"},
            {"day": "Tomorrow", "temp_max": 31.5, "temp_min": 23.0, "condition": "Partly Cloudy"},
            {"day": "Day 3", "temp_max": 29.0, "temp_min": 21.0, "condition": "Rain Showers"}
        ]
