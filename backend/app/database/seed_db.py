import logging
from app.database.database import SessionLocal
from app.models.sensor import SensorDevice, SensorReading
from app.models.alert import Alert

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def seed_data():
    db = SessionLocal()
    try:
        # Seed Node
        node = db.query(SensorDevice).filter_by(device_code="NODE-ALPHA-01").first()
        if not node:
            node = SensorDevice(
                device_code="NODE-ALPHA-01",
                device_type="climate_esp32",
                status="active"
            )
            db.add(node)
            db.commit()
            db.refresh(node)

        # Seed Reading
        reading = SensorReading(
            sensor_id=node.id,
            temperature=28.4,
            humidity=55.0,
            air_quality_pm25=45.0,
            soil_moisture=35.0
        )
        db.add(reading)

        # Seed Alert
        alert = Alert(
            alert_type="poor_aqi",
            title="Air Quality Warning",
            severity="warning",
            message="AQI levels elevated in Sector 4"
        )
        db.add(alert)
        db.commit()

        logger.info("Database seeded successfully!")
    except Exception as e:
        logger.error(f"Error seeding database: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    seed_data()
