import logging
import requests
from typing import Dict, Any, List, Optional
from app.core.config import settings

logger = logging.getLogger("climaxtwin.isro.bhoonidhi")

class BhoonidhiClient:
    """
    Official client for NRSC-ISRO BHOONIDHI Open Earth Observation Data Portal.
    Uses the documented STAC-based API:
      - API Base: https://bhoonidhi.nrsc.gov.in/bhoonidhi-api/
      - Token Auth: /auth/token (requires approved Bhoonidhi account)
      - Search: /data (POST with AOI bounding box & collections)
      - Download: /download
    Access Policy:
      Browsing public catalogs on web does not require authorization.
      Machine-to-machine STAC API access requires an active Bhoonidhi portal account
      and programmatic approval via email: bhoonidhi@nrsc.gov.in.
    """

    BASE_URL = settings.BHOONIDHI_BASE_URL.rstrip("/")
    API_URL = f"{BASE_URL}/bhoonidhi-api"

    def __init__(self):
        self.session = requests.Session()
        self.session.headers.update({
            "User-Agent": "ClimaXTwin-EnvironmentalTwin/1.0 (NRSC Bhoonidhi Integration)"
        })
        self.client_id = settings.BHOONIDHI_CLIENT_ID
        self.api_key = settings.BHOONIDHI_API_KEY
        self._token = None

    def has_credentials(self) -> bool:
        """Checks if Bhoonidhi API credentials are configured in backend environment."""
        return bool(self.client_id and self.api_key and self.client_id.strip() and self.api_key.strip())

    def get_access_status(self) -> Dict[str, Any]:
        """Returns programmatic access authorization status."""
        if not self.has_credentials():
            return {
                "status": "AWAITING_CREDENTIALS_AND_APPROVAL",
                "authorized": False,
                "message": (
                    "BHOONIDHI API credentials not configured. "
                    "1. Register free at https://bhoonidhi.nrsc.gov.in/ "
                    "2. Request API access token by emailing bhoonidhi@nrsc.gov.in with your user ID."
                ),
                "portal_url": "https://bhoonidhi.nrsc.gov.in/",
                "documentation_url": "https://bhoonidhi.nrsc.gov.in/bhoonidhi-api/"
            }
        return {
            "status": "CONFIGURED",
            "authorized": True,
            "client_id": self.client_id[:4] + "***"
        }

    def search_stac(
        self,
        bbox: List[float],
        collections: List[str],
        start_date: str,
        end_date: str
    ) -> Dict[str, Any]:
        """
        Executes STAC search for satellite scenes over target region.
        If credentials are not yet configured, returns a documented catalog descriptor
        with explicit awaiting credentials status.
        """
        if not self.has_credentials():
            return {
                "success": False,
                "status": "AWAITING_CREDENTIALS",
                "message": "Programmatic Bhoonidhi search requires API credentials. See setup guide.",
                "collections": collections,
                "bbox": bbox
            }

        payload = {
            "bbox": bbox,
            "collections": collections,
            "datetime": f"{start_date}T00:00:00Z/{end_date}T23:59:59Z",
            "limit": 10
        }

        try:
            headers = {"Authorization": f"Bearer {self._token}" if self._token else ""}
            resp = self.session.post(f"{self.API_URL}/data", json=payload, headers=headers, timeout=12)
            if resp.status_code == 200:
                return {"success": True, "data": resp.json()}
            else:
                return {"success": False, "status_code": resp.status_code, "detail": resp.text[:200]}
        except Exception as e:
            logger.error(f"Error querying Bhoonidhi STAC API: {e}")
            return {"success": False, "error": str(e)}
