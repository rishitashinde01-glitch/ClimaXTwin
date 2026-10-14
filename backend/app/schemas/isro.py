from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any, Union
from uuid import UUID
from datetime import date, datetime

class ISROCatalogueItemSchema(BaseModel):
    id: Optional[Union[str, UUID]] = None
    dataset_id: str
    official_name: str
    source_portal: str
    source_url: str
    climate_category: str
    satellite_mission: str
    sensor_instrument: str
    spatial_coverage: str
    applicable_regions: List[str]
    temporal_resolution: str
    spatial_resolution: str
    available_start_date: str
    available_end_date: str
    file_format: str
    download_method: str
    access_status: str
    licence: str
    attribution: str
    is_automated_download: bool
    total_granules_cataloged: int = 0
    last_sync_timestamp: Optional[datetime] = None
    description: Optional[str] = None

    class Config:
        from_attributes = True


class ISROObservationSchema(BaseModel):
    id: Optional[Union[str, UUID]] = None
    region_name: str
    latitude: float
    longitude: float
    observation_date: date
    observation_time: Optional[str] = None
    climate_category: str
    parameter_name: str
    parameter_display_label: str
    value: Optional[float] = None
    unit: str
    satellite: str
    sensor: str
    dataset_id: str
    granule_identifier: Optional[str] = None
    provenance_url: str
    data_quality_flag: str
    is_satellite_estimate: bool = True
    notes: Optional[str] = None
    retrieval_timestamp: Optional[datetime] = None

    class Config:
        from_attributes = True


class ISRODisasterEventSchema(BaseModel):
    id: Optional[Union[str, UUID]] = None
    event_id: str
    event_type: str
    event_name: str
    affected_regions: List[str]
    start_date: date
    end_date: date
    peak_intensity: str
    satellite_missions_used: List[str]
    official_report_title: str
    official_source_url: str
    summary_findings: str
    simulation_vs_observation_note: str
    flood_inundated_area_sqkm: Optional[float] = None
    max_sustained_wind_kmh: Optional[float] = None
    is_historical_verified: bool = True
    metadata_json: Optional[Dict[str, Any]] = None

    class Config:
        from_attributes = True


class ISROStorageFileSchema(BaseModel):
    id: Optional[Union[str, UUID]] = None
    file_id: str
    dataset_id: str
    granule_identifier: str
    file_name: str
    storage_path: str
    file_size_bytes: int
    mime_type: str
    status: str
    checksum_sha256: Optional[str] = None
    remote_download_url: Optional[str] = None
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class ISRORegionInfoSchema(BaseModel):
    key: str
    name: str
    state: str
    latitude: float
    longitude: float
    bounding_box: List[float]  # [west, south, east, north]
    river_basins: List[str]
    climate_vulnerabilities: List[str]
    description: str


class ISROSourceStatusSchema(BaseModel):
    portal_name: str
    base_url: str
    discovery_api: str
    download_mechanism: str
    credential_status: str  # ACTIVE_PUBLIC | AWAITING_CREDENTIALS | OGC_MAP_ONLY
    requires_approval: bool
    supported_formats: List[str]
    verified_products_count: int
    notes: str


class ISROIngestRequest(BaseModel):
    region_name: Optional[str] = Field(None, description="Target region (Nagpur, Chandrapur, Bhandara, Chhattisgarh, Uttarakhand, Himachal Pradesh, Rajasthan)")
    dataset_id: Optional[str] = Field(None, description="Official ISRO Dataset ID (e.g. 3RIMG_L2B_HEM, 3DIMG_L2B_LST)")
    climate_category: Optional[str] = Field(None, description="Category filter (temperature, precipitation, cyclone, flood, vegetation_ndvi, soil_moisture, hydrology_risk)")
    start_date: Optional[str] = Field(None, description="Start date YYYY-MM-DD")
    end_date: Optional[str] = Field(None, description="End date YYYY-MM-DD")


class ISROIngestSummaryResponse(BaseModel):
    status: str
    timestamp: datetime
    sources_checked: List[str]
    datasets_synced: int
    records_ingested: int
    regions_covered: List[str]
    provenance_citations: List[str]
    notes: List[str]
