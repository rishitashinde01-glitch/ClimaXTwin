import httpx
import asyncio
import datetime
import logging
from typing import Dict, Any, Optional, List
from app.core.config import settings

logger = logging.getLogger("climaxtwin.nasa")

# Official parameter definitions and metadata for Community AG
NASA_AG_PARAMETERS = {
    "T2M": {"unit": "C", "name": "Temperature at 2 Meters"},
    "T2M_MAX": {"unit": "C", "name": "Maximum Temperature at 2 Meters"},
    "T2M_MIN": {"unit": "C", "name": "Minimum Temperature at 2 Meters"},
    "RH2M": {"unit": "%", "name": "Relative Humidity at 2 Meters"},
    "PRECTOTCORR": {"unit": "mm/day", "name": "Corrected Total Precipitation"},
    "WS10M": {"unit": "m/s", "name": "Wind Speed at 10 Meters"}
}

# Extended parameter definitions matching official NASA POWER Parameter Dictionary
# https://power.larc.nasa.gov/parameters/
NASA_EXTENDED_PARAMETERS = {
    "T2M": {"unit": "C", "name": "Temperature at 2 Meters"},
    "T2M_MAX": {"unit": "C", "name": "Maximum Temperature at 2 Meters"},
    "T2M_MIN": {"unit": "C", "name": "Minimum Temperature at 2 Meters"},
    "RH2M": {"unit": "%", "name": "Relative Humidity at 2 Meters"},
    "PRECTOTCORR": {"unit": "mm/day", "name": "Corrected Total Precipitation"},
    "WS10M": {"unit": "m/s", "name": "Wind Speed at 10 Meters"},
    "PS": {"unit": "kPa", "name": "Surface Pressure"},
    "ALLSKY_SFC_SW_DWN": {"unit": "kW-hr/m^2/day", "name": "All Sky Surface Shortwave Downward Irradiance"}
}

class NASAPowerClient:
    """Client interface for fetching official NASA POWER Daily meteorological observations."""

    def __init__(self, base_url: Optional[str] = None):
        self.base_url = base_url or settings.NASA_POWER_BASE_URL

    @staticmethod
    def _clean_sentinel(val: Any) -> Optional[float]:
        """Convert NASA missing value sentinels (-999.0, -999, <= -900) to None."""
        if val is None:
            return None
        try:
            f_val = float(val)
            if f_val <= -900.0:
                return None
            return f_val
        except (ValueError, TypeError):
            return None

    def validate_inputs(self, lat: float, lon: float, start: str, end: str) -> tuple[str, str]:
        if not (-90.0 <= lat <= 90.0):
            raise ValueError("Latitude must be between -90.0 and 90.0 degrees.")
        if not (-180.0 <= lon <= 180.0):
            raise ValueError("Longitude must be between -180.0 and 180.0 degrees.")

        start_clean = start.replace("-", "").strip()
        end_clean = end.replace("-", "").strip()

        try:
            d_start = datetime.datetime.strptime(start_clean, "%Y%m%d")
            d_end = datetime.datetime.strptime(end_clean, "%Y%m%d")
        except ValueError:
            raise ValueError("Start date and end date must be in YYYYMMDD or YYYY-MM-DD format.")

        if d_start > d_end:
            raise ValueError("Start date cannot be after end date.")

        if (d_end - d_start).days > 366:
            raise ValueError("Date range cannot exceed 366 days per request.")

        return start_clean, end_clean

    async def fetch_daily_power_data(
        self,
        lat: float,
        lon: float,
        start: str,
        end: str,
        community: str = "AG",
        parameters: Optional[Dict[str, Dict[str, str]]] = None
    ) -> Dict[str, Any]:
        """Fetch daily NASA POWER data with bounded retries, input validation, and missing sentinel filtering."""
        start_clean, end_clean = self.validate_inputs(lat, lon, start, end)

        active_params = parameters if parameters is not None else NASA_AG_PARAMETERS
        param_str = ",".join(active_params.keys())
        params = {
            "parameters": param_str,
            "community": community.upper().strip(),
            "longitude": round(lon, 4),
            "latitude": round(lat, 4),
            "start": start_clean,
            "end": end_clean,
            "format": "JSON"
        }

        retries = 2
        last_error = None

        for attempt in range(retries + 1):
            try:
                async with httpx.AsyncClient(timeout=15.0) as client:
                    response = await client.get(self.base_url, params=params)
                    if response.status_code == 200:
                        data = response.json()
                        raw_params = data.get("properties", {}).get("parameter", {})

                        parsed_observations: List[Dict[str, Any]] = []
                        retrieval_ts = datetime.datetime.utcnow().isoformat() + "Z"

                        # Extract parameters
                        for param_key, param_info in active_params.items():
                            param_dict = raw_params.get(param_key, {})
                            for date_str, raw_val in param_dict.items():
                                formatted_date = f"{date_str[:4]}-{date_str[4:6]}-{date_str[6:]}" if len(date_str) == 8 else date_str
                                clean_val = self._clean_sentinel(raw_val)
                                parsed_observations.append({
                                    "latitude": round(lat, 4),
                                    "longitude": round(lon, 4),
                                    "community": community.upper().strip(),
                                    "observation_date": formatted_date,
                                    "parameter": param_key,
                                    "value": clean_val,
                                    "unit": param_info["unit"],
                                    "source": "NASA_POWER_DAILY",
                                    "retrieval_timestamp": retrieval_ts
                                })

                        return {
                            "status": "success",
                            "latitude": round(lat, 4),
                            "longitude": round(lon, 4),
                            "community": community.upper().strip(),
                            "start_date": start_clean,
                            "end_date": end_clean,
                            "parameters": list(active_params.keys()),
                            "observations": parsed_observations,
                            "raw_payload": data
                        }
                    else:
                        err_msg = f"NASA POWER API returned HTTP {response.status_code}: {response.text[:200]}"
                        logger.warning(err_msg)
                        last_error = err_msg
            except (httpx.RequestError, httpx.TimeoutException) as exc:
                last_error = f"HTTP request error to NASA POWER API: {type(exc).__name__} - {str(exc)}"
                logger.warning(f"Attempt {attempt + 1} failed: {last_error}")

            if attempt < retries:
                await asyncio.sleep((attempt + 1) * 1.5)

        raise RuntimeError(f"Failed to fetch NASA POWER data after retries: {last_error}")
