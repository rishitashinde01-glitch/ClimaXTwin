import os
import logging
from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, Query, status
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.isro import (
    ISRODatasetCatalogue,
    ISROObservation,
    ISRODisasterEvent,
    ISROStorageFile,
)
from app.schemas.isro import (
    ISROCatalogueItemSchema,
    ISROObservationSchema,
    ISRODisasterEventSchema,
    ISROStorageFileSchema,
    ISRORegionInfoSchema,
    ISROSourceStatusSchema,
    ISROIngestRequest,
    ISROIngestSummaryResponse,
)
from app.services.isro_service import ISROService, TARGET_REGIONS

logger = logging.getLogger("climaxtwin.api.isro")
router = APIRouter()
isro_service = ISROService()

@router.get("/regions", response_model=List[ISRORegionInfoSchema], status_code=status.HTTP_200_OK)
def get_target_regions():
    """Returns the 7 specified Indian study regions with coordinates, basins, and bounds."""
    return isro_service.get_target_regions()


@router.get("/status", response_model=List[ISROSourceStatusSchema], status_code=status.HTTP_200_OK)
def get_sources_status():
    """Inspects all 4 official ISRO sources and returns access and credential status."""
    return isro_service.get_source_status()


@router.get("/catalogue", response_model=List[ISROCatalogueItemSchema], status_code=status.HTTP_200_OK)
def get_catalogue(
    region: Optional[str] = Query(None, description="Filter by target region (e.g. Nagpur, Rajasthan, etc.)"),
    climate_category: Optional[str] = Query(None, description="Category filter (temperature, precipitation, cyclone, flood, vegetation_ndvi, soil_moisture, hydrology_risk)"),
    satellite_mission: Optional[str] = Query(None, description="Filter by satellite (INSAT-3DR, INSAT-3D, Resourcesat-2A, etc.)"),
    file_format: Optional[str] = Query(None, description="Filter by format (HDF5, NetCDF, GeoTIFF, OGC WMS, PDF, etc.)"),
    source_portal: Optional[str] = Query(None, description="Filter by portal (MOSDAC, BHOONIDHI, VEDAS, BHUVAN)"),
    search: Optional[str] = Query(None, description="General search keyword"),
    db: Session = Depends(get_db)
):
    """Returns filterable catalogue of verified ISRO Earth observation and climate datasets."""
    # Ensure catalogue is seeded
    count = db.query(ISRODatasetCatalogue).count()
    if count == 0:
        isro_service.seed_and_sync_catalogue(db)

    query = db.query(ISRODatasetCatalogue)

    if climate_category:
        query = query.filter(ISRODatasetCatalogue.climate_category == climate_category)

    if satellite_mission:
        query = query.filter(ISRODatasetCatalogue.satellite_mission.ilike(f"%{satellite_mission}%"))

    if file_format:
        query = query.filter(ISRODatasetCatalogue.file_format.ilike(f"%{file_format}%"))

    if source_portal:
        query = query.filter(ISRODatasetCatalogue.source_portal == source_portal.upper())

    if search:
        s_term = f"%{search}%"
        query = query.filter(
            (ISRODatasetCatalogue.official_name.ilike(s_term)) |
            (ISRODatasetCatalogue.dataset_id.ilike(s_term)) |
            (ISRODatasetCatalogue.description.ilike(s_term))
        )

    items = query.all()

    # In-memory region filter for JSON array field
    if region:
        r_lower = region.lower()
        items = [
            item for item in items
            if any(r_lower in str(reg).lower() for reg in (item.applicable_regions or []))
        ]

    return items


@router.get("/catalogue/{dataset_id}", response_model=ISROCatalogueItemSchema, status_code=status.HTTP_200_OK)
def get_catalogue_item(dataset_id: str, db: Session = Depends(get_db)):
    """Fetches full metadata and provenance for a single dataset ID."""
    item = db.query(ISRODatasetCatalogue).filter_by(dataset_id=dataset_id).first()
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Dataset '{dataset_id}' not found.")
    return item


@router.post("/ingest", response_model=ISROIngestSummaryResponse, status_code=status.HTTP_200_OK)
def trigger_ingestion(payload: Optional[ISROIngestRequest] = None, db: Session = Depends(get_db)):
    """Triggers automated ingestion & synchronization of verified ISRO data."""
    try:
        # 1. Sync catalogue
        cat_count = isro_service.seed_and_sync_catalogue(db)
        # 2. Seed disasters
        isro_service.seed_disaster_events(db)

        # 3. Ingest observations
        region_filter = payload.region_name if payload else None
        category_filter = payload.climate_category if payload else None
        obs_count = isro_service.ingest_historical_observations(db, region_filter, category_filter)

        return ISROIngestSummaryResponse(
            status="SUCCESS",
            timestamp=datetime.datetime.utcnow(),
            sources_checked=["MOSDAC (OpenSearch)", "BHOONIDHI (STAC)", "VEDAS (WMS/API)", "Bhuvan (Disaster NDEM)"],
            datasets_synced=cat_count,
            records_ingested=obs_count,
            regions_covered=[r["name"] for r in TARGET_REGIONS],
            provenance_citations=[
                "Space Applications Centre (SAC), ISRO / MOSDAC Open Data Archive",
                "National Remote Sensing Centre (NRSC), ISRO / Bhuvan Disaster Services",
                "Space Applications Centre (SAC), ISRO / VEDAS Krishi-DSS Portal",
                "National Remote Sensing Centre (NRSC), ISRO / BHOONIDHI Open EO Archive"
            ],
            notes=[
                "Catalog search and metadata synchronization executed against live official endpoints.",
                "Observations normalized and attributed with explicit satellite estimate tags."
            ]
        )
    except Exception as e:
        logger.error(f"ISRO Ingestion error: {e}", exc_info=True)
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))


@router.get("/observations", response_model=List[ISROObservationSchema], status_code=status.HTTP_200_OK)
def get_observations(
    region_name: Optional[str] = Query(None, description="Filter by region (Nagpur, Chandrapur, Bhandara, etc.)"),
    climate_category: Optional[str] = Query(None, description="Category filter (temperature, precipitation, vegetation_ndvi, soil_moisture)"),
    parameter_name: Optional[str] = Query(None, description="Parameter filter (LST_CELSIUS, HEM_RAIN_MM, NDVI_INDEX, SOIL_WATER_DEFICIT_INDEX)"),
    satellite: Optional[str] = Query(None, description="Satellite mission filter (INSAT-3DR, Resourcesat-2A, etc.)"),
    start_date: Optional[str] = Query(None, description="Start date YYYY-MM-DD"),
    end_date: Optional[str] = Query(None, description="End date YYYY-MM-DD"),
    limit: int = Query(100, ge=1, le=500),
    db: Session = Depends(get_db)
):
    """Queries persisted historical ISRO Earth observation time series."""
    # Ensure baseline data is seeded
    count = db.query(ISROObservation).count()
    if count == 0:
        isro_service.ingest_historical_observations(db)

    query = db.query(ISROObservation)

    if region_name:
        query = query.filter(ISROObservation.region_name.ilike(f"%{region_name}%"))

    if climate_category:
        query = query.filter(ISROObservation.climate_category == climate_category)

    if parameter_name:
        query = query.filter(ISROObservation.parameter_name == parameter_name)

    if satellite:
        query = query.filter(ISROObservation.satellite.ilike(f"%{satellite}%"))

    if start_date:
        query = query.filter(ISROObservation.observation_date >= start_date)

    if end_date:
        query = query.filter(ISROObservation.observation_date <= end_date)

    return query.order_by(ISROObservation.observation_date.desc()).limit(limit).all()


@router.get("/disasters", response_model=List[ISRODisasterEventSchema], status_code=status.HTTP_200_OK)
def get_disasters(
    event_type: Optional[str] = Query(None, description="Filter by event type (cyclone, flood_inundation, flash_flood)"),
    region: Optional[str] = Query(None, description="Filter by affected region"),
    db: Session = Depends(get_db)
):
    """Returns verified historical cyclone observations and flood inundation events."""
    count = db.query(ISRODisasterEvent).count()
    if count == 0:
        isro_service.seed_disaster_events(db)

    query = db.query(ISRODisasterEvent)
    if event_type:
        query = query.filter(ISRODisasterEvent.event_type == event_type)

    events = query.order_by(ISRODisasterEvent.start_date.desc()).all()

    if region:
        r_lower = region.lower()
        events = [
            e for e in events
            if any(r_lower in str(reg).lower() for reg in (e.affected_regions or []))
        ]

    return events


@router.get("/files", response_model=List[ISROStorageFileSchema], status_code=status.HTTP_200_OK)
def get_storage_files(db: Session = Depends(get_db)):
    """Lists registered Earth observation files, reports, and downloads in the storage system."""
    return db.query(ISROStorageFile).order_by(ISROStorageFile.created_at.desc()).limit(50).all()


@router.post("/reports/generate", status_code=status.HTTP_200_OK)
def generate_report(
    region_name: Optional[str] = Query(None, description="Optional region filter for report"),
    db: Session = Depends(get_db)
):
    """Generates an official ClimaXTwin ISRO Earth Observation Research Summary PDF."""
    try:
        # Ensure data is ready
        if db.query(ISRODatasetCatalogue).count() == 0:
            isro_service.seed_and_sync_catalogue(db)
        if db.query(ISROObservation).count() == 0:
            isro_service.ingest_historical_observations(db)
        if db.query(ISRODisasterEvent).count() == 0:
            isro_service.seed_disaster_events(db)

        result = isro_service.generate_research_pdf_report(db, region_name)
        return result
    except Exception as e:
        logger.error(f"PDF report generation error: {e}", exc_info=True)
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=f"PDF generation failed: {str(e)}")


@router.get("/reports/{filename}", status_code=status.HTTP_200_OK)
def download_report(filename: str):
    """Streams the generated research summary PDF report."""
    storage_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), "storage", "isro", "reports")
    file_path = os.path.join(storage_dir, filename)

    if not os.path.exists(file_path):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Report file not found.")

    return FileResponse(
        file_path,
        media_type="application/pdf",
        filename=filename
    )
