"""
agriculture_service.py - ClimaXTwin
Core precision agriculture service managing farm topology, plots, agronomic advisories,
and unified environmental & soil history.
"""

import datetime
from typing import Dict, Any, List, Optional
from app.database.database import SessionLocal
from app.models.agriculture import (
    Farm,
    Plot,
    CropRecord,
    SoilTestRecord,
    IrrigationEvent,
    AgriculturalObservation,
)
from app.models.sensor import SensorDevice, SensorReading
from app.integrations.agronomy.agronomy_engine import AgronomyEngine, CROP_AGRONOMIC_PROFILES


class AgricultureService:
    """Orchestrates farm plots, live telemetry sync, agronomic evaluations, and history records."""

    @classmethod
    def seed_initial_farm_if_empty(cls) -> Farm:
        """Seeds canonical farm and 4 agricultural plots if database has none."""
        db = SessionLocal()
        try:
            farm = db.query(Farm).first()
            if farm and db.query(Plot).count() >= 4:
                db.expunge_all()
                return farm

            if not farm:
                farm = Farm(
                    name="ClimaXTwin Precision Microclimate Station",
                    location_name="Nagpur Agricultural Research Belt, Maharashtra",
                    latitude=21.1458,
                    longitude=79.0882,
                    total_area_hectares=12.5,
                    owner_name="ClimaXTwin Operations Team",
                )
                db.add(farm)
                db.flush()

            existing_codes = {p.plot_code for p in db.query(Plot).all()}

            plots_spec = [
                {
                    "plot_code": "PLOT-A",
                    "name": "Sector A — North Field (Wheat)",
                    "crop_name": "Wheat",
                    "crop_variety": "HD-2967 (Sharbati)",
                    "area_hectares": 3.2,
                    "soil_type": "Clay Loam",
                    "irrigation_type": "Drip Irrigation",
                    "current_stage": "Vegetative",
                    "target_moisture_min": 45.0,
                    "target_moisture_max": 65.0,
                    "target_temp_min": 16.0,
                    "target_temp_max": 28.0,
                    "grid_position_x": -2.2,
                    "grid_position_z": -1.8,
                },
                {
                    "plot_code": "PLOT-B",
                    "name": "Sector B — East Field (Maize)",
                    "crop_name": "Maize",
                    "crop_variety": "Pioneer 3396 Hybrid",
                    "area_hectares": 2.8,
                    "soil_type": "Silt Loam",
                    "irrigation_type": "Micro-Sprinkler",
                    "current_stage": "Flowering",
                    "target_moisture_min": 55.0,
                    "target_moisture_max": 72.0,
                    "target_temp_min": 20.0,
                    "target_temp_max": 32.0,
                    "grid_position_x": 2.2,
                    "grid_position_z": -1.8,
                },
                {
                    "plot_code": "PLOT-C",
                    "name": "Sector C — South Field (Soybean)",
                    "crop_name": "Soybean",
                    "crop_variety": "JS-335",
                    "area_hectares": 3.5,
                    "soil_type": "Deep Black Soil (Vertisol)",
                    "irrigation_type": "Drip Irrigation",
                    "current_stage": "Vegetative",
                    "target_moisture_min": 45.0,
                    "target_moisture_max": 65.0,
                    "target_temp_min": 20.0,
                    "target_temp_max": 30.0,
                    "grid_position_x": -2.2,
                    "grid_position_z": 2.0,
                },
                {
                    "plot_code": "PLOT-D",
                    "name": "Sector D — West Field (Cotton)",
                    "crop_name": "Cotton",
                    "crop_variety": "Bt RCH-2",
                    "area_hectares": 3.0,
                    "soil_type": "Regur Black Cotton Soil",
                    "irrigation_type": "Drip Irrigation",
                    "current_stage": "Vegetative",
                    "target_moisture_min": 40.0,
                    "target_moisture_max": 60.0,
                    "target_temp_min": 22.0,
                    "target_temp_max": 34.0,
                    "grid_position_x": 2.2,
                    "grid_position_z": 2.0,
                },
            ]

            created_plots = []
            now = datetime.datetime.utcnow()

            for spec in plots_spec:
                if spec["plot_code"] not in existing_codes:
                    p = Plot(
                        farm_id=farm.id,
                        plot_code=spec["plot_code"],
                        name=spec["name"],
                        crop_name=spec["crop_name"],
                        crop_variety=spec["crop_variety"],
                        area_hectares=spec["area_hectares"],
                        soil_type=spec["soil_type"],
                        irrigation_type=spec["irrigation_type"],
                        current_stage=spec["current_stage"],
                        target_moisture_min=spec["target_moisture_min"],
                        target_moisture_max=spec["target_moisture_max"],
                        target_temp_min=spec["target_temp_min"],
                        target_temp_max=spec["target_temp_max"],
                        grid_position_x=spec["grid_position_x"],
                        grid_position_z=spec["grid_position_z"],
                        sowing_date=now - datetime.timedelta(days=45),
                        expected_harvest_date=now + datetime.timedelta(days=75),
                    )
                    db.add(p)
                    db.flush()
                    created_plots.append(p)

                    # Initial Soil Test Record
                    db.add(SoilTestRecord(
                        plot_id=p.id,
                        sample_date=now - datetime.timedelta(days=30),
                        ph=7.2 if p.plot_code in ["PLOT-A", "PLOT-B"] else 7.8,
                        organic_carbon_percent=0.78,
                        nitrogen_kg_ha=260.0 if p.plot_code == "PLOT-A" else 230.0,
                        phosphorus_kg_ha=24.0,
                        potassium_kg_ha=290.0,
                        electrical_conductivity_ds_m=0.58,
                        soil_texture=spec["soil_type"],
                        source="ICAR-NBSS&LUP Soil Testing Lab",
                    ))

                    # Recent Irrigation Events
                    db.add(IrrigationEvent(
                        plot_id=p.id,
                        timestamp=now - datetime.timedelta(days=3, hours=4),
                        duration_minutes=60.0,
                        water_depth_mm=18.0,
                        volume_liters=round(18.0 * 10000.0 * spec["area_hectares"]),
                        method=spec["irrigation_type"],
                        reason="Pre-scheduled vegetative root development cycle",
                        source="Automated Sensor Trigger",
                    ))

                    # Seed 7 days of historical observations
                    for d in range(7, 0, -1):
                        obs_time = now - datetime.timedelta(days=d, hours=2)
                        base_moisture = 48.0 - (d * 1.5) if d > 3 else (54.0 - d * 2.0)
                        db.add(AgriculturalObservation(
                            plot_id=p.id,
                            timestamp=obs_time,
                            temperature=26.5 + (d % 3),
                            humidity=58.0 - (d % 4),
                            soil_moisture=round(base_moisture, 1),
                            rainfall=0.0 if d != 4 else 8.5,
                            light_lux=42000.0,
                            source="ESP32 Live Sensor" if d <= 2 else "NASA POWER Daily",
                            data_type="measured" if d <= 2 else "remotely_sensed",
                            quality_flag="VERIFIED",
                        ))

            db.commit()
            db.expunge_all()
            return farm
        except Exception:
            db.rollback()
            raise
        finally:
            db.close()

    @classmethod
    def get_all_plots(cls) -> List[Dict[str, Any]]:
        """Returns summary of all plots with current live/simulated status."""
        cls.seed_initial_farm_if_empty()
        db = SessionLocal()
        try:
            plots = db.query(Plot).order_by(Plot.plot_code).all()
            
            # Fetch latest hardware reading if available
            latest_hw = db.query(SensorReading).order_by(SensorReading.timestamp.desc()).first()

            out = []
            for p in plots:
                # Get latest observation
                latest_obs = db.query(AgriculturalObservation).filter(AgriculturalObservation.plot_id == p.id).order_by(AgriculturalObservation.timestamp.desc()).first()
                
                # Determine moisture & temp
                curr_moisture = latest_obs.soil_moisture if latest_obs else (p.target_moisture_min + 5.0)
                curr_temp = latest_obs.temperature if latest_obs else 26.5
                curr_humidity = latest_obs.humidity if latest_obs else 60.0
                rainfall = latest_obs.rainfall if latest_obs else 0.0

                advisory = AgronomyEngine.evaluate_plot(
                    crop_name=p.crop_name,
                    growth_stage=p.current_stage,
                    current_soil_moisture=curr_moisture,
                    temperature=curr_temp,
                    humidity=curr_humidity,
                    rainfall_detected=(rainfall > 0.5),
                    rainfall_amount_mm=rainfall,
                    area_hectares=p.area_hectares,
                    irrigation_method=p.irrigation_type,
                )

                out.append({
                    "id": str(p.id),
                    "plot_code": p.plot_code,
                    "name": p.name,
                    "crop_name": p.crop_name,
                    "crop_variety": p.crop_variety,
                    "area_hectares": p.area_hectares,
                    "soil_type": p.soil_type,
                    "irrigation_type": p.irrigation_type,
                    "current_stage": p.current_stage,
                    "position_3d": [p.grid_position_x, 0.0, p.grid_position_z],
                    "telemetry": {
                        "soil_moisture": curr_moisture,
                        "temperature": curr_temp,
                        "humidity": curr_humidity,
                        "rainfall": rainfall,
                        "last_updated": latest_obs.timestamp.isoformat() + "Z" if latest_obs else None,
                    },
                    "advisory": advisory,
                })
            return out
        finally:
            db.close()

    @classmethod
    def get_plot_details(cls, plot_code: str) -> Optional[Dict[str, Any]]:
        """Returns full details, soil tests, crop records, and irrigation history for a plot."""
        cls.seed_initial_farm_if_empty()
        db = SessionLocal()
        try:
            plot = db.query(Plot).filter(Plot.plot_code == plot_code).first()
            if not plot:
                return None

            latest_soil = db.query(SoilTestRecord).filter(SoilTestRecord.plot_id == plot.id).order_by(SoilTestRecord.sample_date.desc()).first()
            recent_irrigations = db.query(IrrigationEvent).filter(IrrigationEvent.plot_id == plot.id).order_by(IrrigationEvent.timestamp.desc()).limit(5).all()
            recent_observations = db.query(AgriculturalObservation).filter(AgriculturalObservation.plot_id == plot.id).order_by(AgriculturalObservation.timestamp.desc()).limit(14).all()

            latest_obs = recent_observations[0] if recent_observations else None
            moisture = latest_obs.soil_moisture if latest_obs else 50.0
            temp = latest_obs.temperature if latest_obs else 26.0
            hum = latest_obs.humidity if latest_obs else 60.0
            rain = latest_obs.rainfall if latest_obs else 0.0

            advisory = AgronomyEngine.evaluate_plot(
                crop_name=plot.crop_name,
                growth_stage=plot.current_stage,
                current_soil_moisture=moisture,
                temperature=temp,
                humidity=hum,
                rainfall_detected=(rain > 0.5),
                rainfall_amount_mm=rain,
                area_hectares=plot.area_hectares,
                irrigation_method=plot.irrigation_type,
            )

            return {
                "id": str(plot.id),
                "plot_code": plot.plot_code,
                "name": plot.name,
                "crop_name": plot.crop_name,
                "crop_variety": plot.crop_variety,
                "area_hectares": plot.area_hectares,
                "soil_type": plot.soil_type,
                "irrigation_type": plot.irrigation_type,
                "current_stage": plot.current_stage,
                "sowing_date": plot.sowing_date.isoformat() if plot.sowing_date else None,
                "expected_harvest_date": plot.expected_harvest_date.isoformat() if plot.expected_harvest_date else None,
                "position_3d": [plot.grid_position_x, 0.0, plot.grid_position_z],
                "advisory": advisory,
                "soil_test": {
                    "sample_date": latest_soil.sample_date.isoformat() if latest_soil else None,
                    "ph": latest_soil.ph if latest_soil else 7.0,
                    "organic_carbon_percent": latest_soil.organic_carbon_percent if latest_soil else 0.75,
                    "nitrogen_kg_ha": latest_soil.nitrogen_kg_ha if latest_soil else 240.0,
                    "phosphorus_kg_ha": latest_soil.phosphorus_kg_ha if latest_soil else 22.0,
                    "potassium_kg_ha": latest_soil.potassium_kg_ha if latest_soil else 280.0,
                    "electrical_conductivity_ds_m": latest_soil.electrical_conductivity_ds_m if latest_soil else 0.6,
                    "soil_texture": latest_soil.soil_texture if latest_soil else plot.soil_type,
                    "source": latest_soil.source if latest_soil else "Soil Health Card",
                } if latest_soil else None,
                "recent_irrigations": [
                    {
                        "timestamp": ev.timestamp.isoformat(),
                        "duration_minutes": ev.duration_minutes,
                        "water_depth_mm": ev.water_depth_mm,
                        "volume_liters": ev.volume_liters,
                        "method": ev.method,
                        "reason": ev.reason,
                        "source": ev.source,
                    }
                    for ev in recent_irrigations
                ],
                "recent_observations": [
                    {
                        "timestamp": obs.timestamp.isoformat(),
                        "temperature": obs.temperature,
                        "humidity": obs.humidity,
                        "soil_moisture": obs.soil_moisture,
                        "rainfall": obs.rainfall,
                        "source": obs.source,
                        "data_type": obs.data_type,
                    }
                    for obs in recent_observations
                ],
            }
        finally:
            db.close()

    @classmethod
    def get_history(
        cls,
        plot_code: Optional[str] = None,
        source: Optional[str] = None,
        date_from: Optional[str] = None,
        date_to: Optional[str] = None,
        limit: int = 200,
    ) -> Dict[str, Any]:
        """Unified history retrieval for environmental telemetry, soil tests, and irrigation events."""
        cls.seed_initial_farm_if_empty()
        db = SessionLocal()
        try:
            obs_query = db.query(AgriculturalObservation, Plot).join(Plot, AgriculturalObservation.plot_id == Plot.id)
            if plot_code and plot_code != "ALL":
                obs_query = obs_query.filter(Plot.plot_code == plot_code)
            if source and source != "ALL":
                obs_query = obs_query.filter(AgriculturalObservation.source == source)
            if date_from:
                try:
                    obs_query = obs_query.filter(AgriculturalObservation.timestamp >= datetime.datetime.fromisoformat(date_from))
                except Exception:
                    pass
            if date_to:
                try:
                    obs_query = obs_query.filter(AgriculturalObservation.timestamp <= datetime.datetime.fromisoformat(date_to))
                except Exception:
                    pass

            obs_records = obs_query.order_by(AgriculturalObservation.timestamp.desc()).limit(limit).all()

            # Irrigation events
            irrig_query = db.query(IrrigationEvent, Plot).join(Plot, IrrigationEvent.plot_id == Plot.id)
            if plot_code and plot_code != "ALL":
                irrig_query = irrig_query.filter(Plot.plot_code == plot_code)
            irrig_records = irrig_query.order_by(IrrigationEvent.timestamp.desc()).limit(50).all()

            # Soil tests
            soil_query = db.query(SoilTestRecord, Plot).join(Plot, SoilTestRecord.plot_id == Plot.id)
            if plot_code and plot_code != "ALL":
                soil_query = soil_query.filter(Plot.plot_code == plot_code)
            soil_records = soil_query.order_by(SoilTestRecord.sample_date.desc()).limit(20).all()

            return {
                "total_observations": len(obs_records),
                "observations": [
                    {
                        "timestamp": o.timestamp.isoformat() + "Z" if o.timestamp else None,
                        "plot_code": p.plot_code,
                        "plot_name": p.name,
                        "crop_name": p.crop_name,
                        "temperature": o.temperature,
                        "humidity": o.humidity,
                        "soil_moisture": o.soil_moisture,
                        "rainfall": o.rainfall,
                        "light_lux": o.light_lux,
                        "source": o.source,
                        "data_type": o.data_type,
                        "quality_flag": o.quality_flag,
                    }
                    for o, p in obs_records
                ],
                "irrigation_events": [
                    {
                        "timestamp": i.timestamp.isoformat() + "Z" if i.timestamp else None,
                        "plot_code": p.plot_code,
                        "crop_name": p.crop_name,
                        "duration_minutes": i.duration_minutes,
                        "water_depth_mm": i.water_depth_mm,
                        "volume_liters": i.volume_liters,
                        "method": i.method,
                        "reason": i.reason,
                        "source": i.source,
                    }
                    for i, p in irrig_records
                ],
                "soil_tests": [
                    {
                        "sample_date": s.sample_date.isoformat() + "Z" if s.sample_date else None,
                        "plot_code": p.plot_code,
                        "crop_name": p.crop_name,
                        "ph": s.ph,
                        "organic_carbon_percent": s.organic_carbon_percent,
                        "nitrogen_kg_ha": s.nitrogen_kg_ha,
                        "phosphorus_kg_ha": s.phosphorus_kg_ha,
                        "potassium_kg_ha": s.potassium_kg_ha,
                        "electrical_conductivity_ds_m": s.electrical_conductivity_ds_m,
                        "soil_texture": s.soil_texture,
                        "source": s.source,
                        "laboratory_name": s.laboratory_name,
                    }
                    for s, p in soil_records
                ],
            }
        finally:
            db.close()
