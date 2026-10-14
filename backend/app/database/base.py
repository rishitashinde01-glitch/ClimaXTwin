# Import all models here for Alembic and SQLAlchemy discovery
from app.database.database import Base  # noqa
from app.models.user import User  # noqa
from app.models.sensor import SensorDevice, SensorReading  # noqa
from app.models.climate import ClimateRecord, Location  # noqa
from app.models.weather import WeatherRecord  # noqa
from app.models.prediction import Prediction, Anomaly  # noqa
from app.models.alert import Alert, Notification  # noqa
from app.models.verification import VerificationRecord  # noqa
from app.models.chatbot import ChatMessage  # noqa
from app.models.nasa import NasaObservation  # noqa
from app.models.isro import ISRODatasetCatalogue, ISROObservation, ISRODisasterEvent, ISROStorageFile  # noqa
from app.models.agriculture import Farm, Plot, CropRecord, SoilTestRecord, IrrigationEvent, AgriculturalObservation, DataImportJob  # noqa
