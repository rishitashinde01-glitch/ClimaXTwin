import logging
import requests
from typing import Dict, Any, List, Optional
from app.core.config import settings

logger = logging.getLogger("climaxtwin.isro.bhuvan")

class BhuvanClient:
    """
    Official client for NRSC-ISRO Bhuvan geospatial portal and Disaster Services.
    Interacts with:
      - Bhuvan Portal: https://bhuvan.nrsc.gov.in/
      - Disaster Services & NDEM (National Database for Emergency Management)
      - OGC Web Map Services (WMS 1.1.1): https://bhuvan-vec2.nrsc.gov.in/bhuvan/wms
      - Spatial Flood Early Warning System (National Hydrology Project - NHP)
      - LULC 1:50K and Multi-year Flood Hazard Zonation
    """

    BASE_URL = settings.BHUVAN_BASE_URL.rstrip("/")
    WMS_URL = "https://bhuvan-vec2.nrsc.gov.in/bhuvan/wms"
    DISASTER_PORTAL_URL = f"{BASE_URL}/disaster/disaster.php"

    def __init__(self):
        self.session = requests.Session()
        self.session.headers.update({
            "User-Agent": "ClimaXTwin-EnvironmentalTwin/1.0 (Bhuvan Disaster Services Integration)"
        })

    def get_disaster_layers(self) -> List[Dict[str, Any]]:
        """Returns verified flood inundation, hazard, and disaster services on Bhuvan."""
        return [
            {
                "layer_name": "BHUVAN_FLOOD_INUNDATION_NDEM",
                "title": "Satellite-Derived Active Flood Inundation Extent (EOS-04 SAR / Optical)",
                "category": "flood",
                "wms_url": self.WMS_URL,
                "portal_url": self.DISASTER_PORTAL_URL,
                "coverage": "River Basins (Godavari, Wainganga, Mahanadi, Ganga, Beas, Yamuna)",
                "spatial_resolution": "10m to 30m SAR resolution",
                "temporal_resolution": "Rapid response event-based",
                "attribution": "Disaster Management Support (DMS) Group, NRSC, ISRO"
            },
            {
                "layer_name": "BHUVAN_ANNUAL_FLOOD_LAYERS",
                "title": "Historical Annual Inundated Areas & Flood Frequency (1998-Present)",
                "category": "flood",
                "wms_url": self.WMS_URL,
                "portal_url": self.DISASTER_PORTAL_URL,
                "coverage": "National river basins",
                "spatial_resolution": "30m to 56m grid",
                "temporal_resolution": "Annual cumulative",
                "attribution": "National Remote Sensing Centre (NRSC), ISRO"
            },
            {
                "layer_name": "BHUVAN_FLOOD_HAZARD_ZONATION",
                "title": "National Flood Hazard Zonation (Very High to Low Return Periods)",
                "category": "flood",
                "wms_url": self.WMS_URL,
                "portal_url": self.DISASTER_PORTAL_URL,
                "coverage": "Flood-prone river corridors in Maharashtra, Chhattisgarh, etc.",
                "spatial_resolution": "1:50,000 scale vector",
                "temporal_resolution": "Hydrological return period classification",
                "attribution": "NRSC, ISRO / NDEM"
            },
            {
                "layer_name": "BHUVAN_NHP_SFEWS_MODEL",
                "title": "Spatial Flood Early Warning System (SFEWS) - 1D/2D Hydrodynamic Basin Inundation",
                "category": "hydrology_risk",
                "wms_url": self.WMS_URL,
                "portal_url": "https://bhuvan-app1.nrsc.gov.in/nhp/",
                "coverage": "Godavari, Mahanadi, and Tapi River Basins",
                "spatial_resolution": "Hydrodynamic cross-section & 30m DEM grid",
                "temporal_resolution": "Medium-range hydrodynamic forecast simulation",
                "attribution": "National Hydrology Project (NHP), NRSC-ISRO & Ministry of Jal Shakti"
            },
            {
                "layer_name": "BHUVAN_LULC_50K",
                "title": "Land Use / Land Cover (LULC) 1:50,000 Scale Dynamic Monitoring",
                "category": "vegetation_ndvi",
                "wms_url": self.WMS_URL,
                "portal_url": self.BASE_URL,
                "coverage": "Pan-India",
                "spatial_resolution": "1:50,000 scale (Resourcesat LISS-III)",
                "temporal_resolution": "5-year cycle national survey",
                "attribution": "NRSC, ISRO"
            }
        ]

    def verify_service_health(self) -> Dict[str, Any]:
        """Checks responsiveness of official Bhuvan portal."""
        try:
            resp = self.session.get(self.BASE_URL, timeout=8)
            return {
                "accessible": resp.status_code == 200,
                "status_code": resp.status_code,
                "url": self.BASE_URL
            }
        except Exception as e:
            logger.warning(f"Bhuvan portal health check note: {e}")
            return {
                "accessible": False,
                "error": str(e),
                "url": self.BASE_URL
            }
