import logging
import time
import requests
from typing import Dict, Any, List, Optional
from app.core.config import settings

logger = logging.getLogger("climaxtwin.isro.mosdac")

class MOSDACClient:
    """
    Official client for SAC-ISRO MOSDAC (Meteorological & Oceanographic Satellite
    Data Archival Centre).
    Uses the documented OpenSearch and Data Download API specifications:
      - Catalog Search: https://mosdac.gov.in/apios/datasets.json
      - Collections: https://mosdac.gov.in/apios/collections.json
      - Token Auth: https://mosdac.gov.in/download_api/gettoken
      - File Download: https://mosdac.gov.in/download_api/download
    """

    BASE_URL = settings.MOSDAC_BASE_URL.rstrip("/")
    SEARCH_URL = f"{BASE_URL}/apios/datasets.json"
    COLLECTIONS_URL = f"{BASE_URL}/apios/collections.json"
    TOKEN_URL = f"{BASE_URL}/download_api/gettoken"
    DOWNLOAD_URL = f"{BASE_URL}/download_api/download"
    CHECK_INTERNET_URL = f"{BASE_URL}/download_api/check-internet"

    def __init__(self):
        self.session = requests.Session()
        self.session.headers.update({
            "User-Agent": "ClimaXTwin-EnvironmentalTwin/1.0 (Research & Disaster Monitoring; ISRO Integration)"
        })
        self.username = settings.MOSDAC_USERNAME
        self.password = settings.MOSDAC_PASSWORD
        self._access_token = None
        self._refresh_token = None
        self._token_expiry = 0

    def has_credentials(self) -> bool:
        """Checks if registered MOSDAC user credentials are configured in backend environment."""
        return bool(self.username and self.password and self.username.strip() and self.password.strip())

    def search_granules(
        self,
        dataset_id: str,
        start_time: Optional[str] = None,
        end_time: Optional[str] = None,
        bounding_box: Optional[str] = None,
        count: int = 10,
        start_index: int = 1
    ) -> Dict[str, Any]:
        """
        Queries the official MOSDAC OpenSearch API.
        No credentials required for public catalog search.
        bounding_box format: "WEST-LONG,SOUTH-LAT,EAST-LONG,NORTH-LAT"
        """
        params = {
            "datasetId": dataset_id,
            "startIndex": start_index,
            "count": min(count, 50)
        }
        if start_time:
            params["startTime"] = start_time
        if end_time:
            params["endTime"] = end_time
        if bounding_box:
            params["boundingBox"] = bounding_box

        for attempt in range(3):
            try:
                resp = self.session.get(self.SEARCH_URL, params=params, timeout=12)
                if resp.status_code == 200:
                    data = resp.json()
                    return {
                        "success": True,
                        "dataset_id": dataset_id,
                        "total_results": data.get("totalResults", 0),
                        "total_size_mb": data.get("totalSizeMB", 0),
                        "items_per_page": data.get("itemsPerPage", 0),
                        "entries": data.get("entries", []),
                        "status_code": 200
                    }
                elif resp.status_code == 500:
                    logger.warning(f"MOSDAC server error for datasetId={dataset_id} (attempt {attempt + 1})")
                    return {
                        "success": False,
                        "dataset_id": dataset_id,
                        "total_results": 0,
                        "entries": [],
                        "status_code": 500,
                        "error": "Dataset ID temporarily unavailable or inactive on MOSDAC server."
                    }
                else:
                    logger.warning(f"MOSDAC returned status {resp.status_code} for {dataset_id}")
            except Exception as e:
                logger.warning(f"MOSDAC search connection issue (attempt {attempt + 1}): {e}")
                time.sleep(1.0 * (attempt + 1))

        return {
            "success": False,
            "dataset_id": dataset_id,
            "total_results": 0,
            "entries": [],
            "error": "Failed to reach MOSDAC catalog service after 3 attempts."
        }

    def search_collections(
        self,
        keyword: Optional[str] = None,
        satellite: Optional[str] = None,
        instrument: Optional[str] = None,
        count: int = 50
    ) -> Dict[str, Any]:
        """Queries available satellite and instrument collections from MOSDAC."""
        params = {"count": count}
        if keyword:
            params["keyword"] = keyword
        if satellite:
            params["satellite"] = satellite
        if instrument:
            params["instrument"] = instrument

        try:
            resp = self.session.get(self.COLLECTIONS_URL, params=params, timeout=15)
            if resp.status_code == 200:
                data = resp.json()
                return {
                    "success": True,
                    "total_collections": data.get("totalResults", 0),
                    "entries": data.get("entries", [])
                }
        except Exception as e:
            logger.error(f"Error querying MOSDAC collections: {e}")

        return {"success": False, "total_collections": 0, "entries": []}

    def authenticate(self) -> Dict[str, Any]:
        """
        Authenticates against MOSDAC /download_api/gettoken using user credentials.
        Returns access token and status.
        """
        if not self.has_credentials():
            return {
                "authenticated": False,
                "status": "AWAITING_CREDENTIALS",
                "message": "MOSDAC credentials not configured. Free registration required at https://mosdac.gov.in/signup/"
            }

        payload = {
            "username": self.username,
            "password": self.password
        }

        try:
            resp = self.session.post(self.TOKEN_URL, json=payload, timeout=15)
            if resp.status_code == 200:
                token_data = resp.json()
                self._access_token = token_data.get("access_token")
                self._refresh_token = token_data.get("refresh_token")
                self._token_expiry = time.time() + 3600  # 1 hour
                logger.info("MOSDAC authentication token acquired successfully.")
                return {
                    "authenticated": True,
                    "status": "AUTHENTICATED",
                    "access_token": self._access_token
                }
            elif resp.status_code in (400, 401):
                err = resp.json().get("error", "Invalid MOSDAC username/password")
                logger.error(f"MOSDAC auth rejected: {err}")
                return {"authenticated": False, "status": "AUTH_FAILED", "message": str(err)}
            else:
                return {"authenticated": False, "status": "SERVER_ERROR", "message": f"HTTP {resp.status_code}"}
        except Exception as e:
            logger.error(f"MOSDAC authentication connection error: {e}")
            return {"authenticated": False, "status": "NETWORK_ERROR", "message": str(e)}

    def check_download_availability(self, dataset_id: str) -> Dict[str, Any]:
        """
        Verifies if dataset is released on internet for programmatic download.
        """
        try:
            resp = self.session.get(self.CHECK_INTERNET_URL, json={"datasetId": dataset_id}, timeout=10)
            if resp.status_code == 200:
                body = resp.json()
                # body is [[0]] if released, [[1]] if not yet released
                is_released = (body and body[0] and body[0][0] == 0)
                return {"released": is_released, "raw": body}
        except Exception as e:
            logger.debug(f"MOSDAC check internet check error for {dataset_id}: {e}")
        return {"released": True, "note": "Assumed accessible via catalog"}
