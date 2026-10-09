import datetime
import logging
from typing import Dict, Any, List, Optional
from sqlalchemy.orm import Session
from sqlalchemy import select
from sqlalchemy.dialects.postgresql import insert as pg_insert
from app.integrations.nasa.client import NASAPowerClient, NASA_AG_PARAMETERS
from app.models.nasa import NasaObservation

logger = logging.getLogger("climaxtwin.nasa_service")

class NASAService:
    """Service handling NASA POWER API ingestion and database observation queries."""

    @staticmethod
    async def ingest_nasa_data(
        db: Session,
        lat: float,
        lon: float,
        start: str,
        end: str,
        community: str = "AG"
    ) -> Dict[str, Any]:
        """Fetch NASA POWER data and perform idempotent upserts into database."""
        client = NASAPowerClient()
        data = await client.fetch_daily_power_data(lat, lon, start, end, community)

        observations = data.get("observations", [])
        if not observations:
            return {
                "status": "success",
                "latitude": round(lat, 4),
                "longitude": round(lon, 4),
                "community": community.upper().strip(),
                "start_date": start,
                "end_date": end,
                "parameters": list(NASA_AG_PARAMETERS.keys()),
                "total_observations_saved": 0,
                "source": "NASA_POWER_DAILY"
            }

        saved_count = 0
        bind_engine = db.get_bind()
        is_postgres = bind_engine.dialect.name == "postgresql"

        try:
            for obs in observations:
                obs_date = datetime.datetime.strptime(obs["observation_date"], "%Y-%m-%d").date()
                retrieval_dt = datetime.datetime.fromisoformat(obs["retrieval_timestamp"].replace("Z", "+00:00"))

                if is_postgres:
                    # Database-native PostgreSQL ON CONFLICT DO UPDATE
                    stmt = pg_insert(NasaObservation).values(
                        latitude=obs["latitude"],
                        longitude=obs["longitude"],
                        community=obs["community"],
                        observation_date=obs_date,
                        parameter=obs["parameter"],
                        value=obs["value"],
                        unit=obs["unit"],
                        source=obs["source"],
                        retrieval_timestamp=retrieval_dt,
                    )
                    stmt = stmt.on_conflict_do_update(
                        constraint="uix_nasa_obs_lat_lon_date_param_community",
                        set_={
                            "value": stmt.excluded.value,
                            "unit": stmt.excluded.unit,
                            "source": stmt.excluded.source,
                            "retrieval_timestamp": stmt.excluded.retrieval_timestamp,
                        }
                    )
                    db.execute(stmt)
                else:
                    # Generic / SQLite fallback query + update/insert logic
                    existing = db.query(NasaObservation).filter(
                        NasaObservation.latitude == obs["latitude"],
                        NasaObservation.longitude == obs["longitude"],
                        NasaObservation.community == obs["community"],
                        NasaObservation.observation_date == obs_date,
                        NasaObservation.parameter == obs["parameter"]
                    ).first()

                    if existing:
                        existing.value = obs["value"]
                        existing.unit = obs["unit"]
                        existing.source = obs["source"]
                        existing.retrieval_timestamp = retrieval_dt
                    else:
                        new_obs = NasaObservation(
                            latitude=obs["latitude"],
                            longitude=obs["longitude"],
                            community=obs["community"],
                            observation_date=obs_date,
                            parameter=obs["parameter"],
                            value=obs["value"],
                            unit=obs["unit"],
                            source=obs["source"],
                            retrieval_timestamp=retrieval_dt
                        )
                        db.add(new_obs)

                saved_count += 1

            db.commit()
            logger.info(f"Successfully ingested and upserted {saved_count} NASA POWER observations.")

            return {
                "status": "success",
                "latitude": round(lat, 4),
                "longitude": round(lon, 4),
                "community": community.upper().strip(),
                "start_date": start,
                "end_date": end,
                "parameters": list(NASA_AG_PARAMETERS.keys()),
                "total_observations_saved": saved_count,
                "source": "NASA_POWER_DAILY"
            }
        except Exception as exc:
            db.rollback()
            logger.error(f"Error persisting NASA POWER observations to database: {exc}", exc_info=True)
            raise RuntimeError(f"Database persistence failure: {str(exc)}")

    @staticmethod
    def get_stored_nasa_observations(
        db: Session,
        lat: float,
        lon: float,
        start: Optional[str] = None,
        end: Optional[str] = None,
        community: str = "AG",
        parameter: Optional[str] = None
    ) -> List[Dict[str, Any]]:
        """Query stored NASA POWER observations from database."""
        query = db.query(NasaObservation).filter(
            NasaObservation.latitude == round(lat, 4),
            NasaObservation.longitude == round(lon, 4),
            NasaObservation.community == community.upper().strip()
        )

        if start:
            clean_start = start.replace("-", "").strip()
            d_start = datetime.datetime.strptime(clean_start, "%Y%m%d").date()
            query = query.filter(NasaObservation.observation_date >= d_start)

        if end:
            clean_end = end.replace("-", "").strip()
            d_end = datetime.datetime.strptime(clean_end, "%Y%m%d").date()
            query = query.filter(NasaObservation.observation_date <= d_end)

        if parameter:
            query = query.filter(NasaObservation.parameter == parameter.upper().strip())

        query = query.order_by(NasaObservation.observation_date.asc(), NasaObservation.parameter.asc())
        records = query.all()

        results = []
        for r in records:
            results.append({
                "id": str(r.id),
                "latitude": r.latitude,
                "longitude": r.longitude,
                "community": r.community,
                "observation_date": r.observation_date.isoformat(),
                "parameter": r.parameter,
                "value": r.value,
                "unit": r.unit,
                "source": r.source,
                "retrieval_timestamp": r.retrieval_timestamp.isoformat()
            })

        return results
