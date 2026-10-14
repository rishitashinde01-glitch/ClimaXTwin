import logging
import requests
from typing import Dict, Any, List, Optional
from app.core.config import settings

logger = logging.getLogger("climaxtwin.isro.vedas")

class VEDASClient:
    """
    Official client for SAC-ISRO VEDAS (Visualisation of Earth observation
    Data and Archival System).
    Interacts with:
      - VEDAS Portal & API Centre: https://vedas.sac.gov.in/
      - Krishi-DSS Drought & Agriculture Applications
      - OGC Web Map Services (WMS/WCS) for NDVI and Soil Wetness Index
      - Desertification & Land Degradation Geo-statistical Atlas
    """

    BASE_URL = settings.VEDAS_BASE_URL.rstrip("/")
    WMS_URL = f"{BASE_URL}/vedas-wms/service"

    def __init__(self):
        self.session = requests.Session()
        self.session.headers.update({
            "User-Agent": "ClimaXTwin-EnvironmentalTwin/1.0 (VEDAS Geospatial Integration)"
        })

    def get_wms_layers(self) -> List[Dict[str, Any]]:
        """Returns verified environmental and vegetation layers hosted on VEDAS."""
        return [
            {
                "layer_name": "VEDAS_NDVI_15D_COMPOSITE",
                "title": "15-Day Maximum Value Composite NDVI (AWiFS / Sentinel-2)",
                "category": "vegetation_ndvi",
                "wms_url": self.WMS_URL,
                "spatial_resolution": "56m (AWiFS) / 10m (Sentinel-2)",
                "temporal_resolution": "15-day composite",
                "attribution": "Space Applications Centre (SAC), ISRO - VEDAS"
            },
            {
                "layer_name": "VEDAS_SWDI_DROUGHT_INDEX",
                "title": "Soil Water Deficit Index (SWDI) Agricultural Drought Assessment",
                "category": "soil_moisture",
                "wms_url": self.WMS_URL,
                "spatial_resolution": "5 km grid",
                "temporal_resolution": "Weekly",
                "attribution": "SAC, ISRO / Krishi-DSS"
            },
            {
                "layer_name": "VEDAS_VCI_VEG_CONDITION",
                "title": "Vegetation Condition Index (VCI) Drought Vulnerability",
                "category": "vegetation_ndvi",
                "wms_url": self.WMS_URL,
                "spatial_resolution": "1 km grid",
                "temporal_resolution": "Fortnightly",
                "attribution": "SAC, ISRO - VEDAS"
            },
            {
                "layer_name": "VEDAS_DESERTIFICATION_STATUS",
                "title": "Desertification and Land Degradation Atlas of India",
                "category": "soil_moisture",
                "wms_url": self.WMS_URL,
                "spatial_resolution": "1:500,000 scale / District level",
                "temporal_resolution": "5-year cycle atlas",
                "attribution": "SAC, ISRO"
            }
        ]

    def verify_service_health(self) -> Dict[str, Any]:
        """Checks responsiveness of official VEDAS portal."""
        try:
            resp = self.session.get(self.BASE_URL, timeout=8)
            return {
                "accessible": resp.status_code == 200,
                "status_code": resp.status_code,
                "url": self.BASE_URL
            }
        except Exception as e:
            logger.warning(f"VEDAS portal health check note: {e}")
            return {
                "accessible": False,
                "error": str(e),
                "url": self.BASE_URL
            }
