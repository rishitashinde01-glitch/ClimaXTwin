import os
from pathlib import Path
from pydantic import model_validator
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PROJECT_NAME: str = "ClimaXTwin"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api"
    ENV: str = os.getenv("ENV", "development")
    HOST: str = os.getenv("HOST", "0.0.0.0")
    PORT: int = int(os.getenv("PORT", "8000"))

    # CORS Configuration
    CORS_ORIGINS: str = os.getenv("CORS_ORIGINS", "*")

    # Database Configuration (supports DATABASE_URL or SUPABASE_DB_URL)
    SUPABASE_URL: str = os.getenv("SUPABASE_URL", "")
    SUPABASE_ANON_KEY: str = os.getenv("SUPABASE_ANON_KEY", "")
    SUPABASE_SERVICE_ROLE_KEY: str = os.getenv("SUPABASE_SERVICE_ROLE_KEY", "")
    SUPABASE_DB_URL: str = os.getenv(
        "DATABASE_URL",
        os.getenv("SUPABASE_DB_URL", "")
    )

    # Security
    JWT_SECRET: str = os.getenv(
        "JWT_SECRET", "local-development-only-change-before-deploy"
    )
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24  # 1 day

    # External APIs
    OPENAI_API_KEY: str = os.getenv("OPENAI_API_KEY", "")
    OPENAI_MODEL: str = os.getenv("OPENAI_MODEL", "gpt-4o-mini")
    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "")
    OPENWEATHER_API_KEY: str = os.getenv("OPENWEATHER_API_KEY", "")
    NASA_POWER_BASE_URL: str = os.getenv("NASA_POWER_BASE_URL", "https://power.larc.nasa.gov/api/temporal/daily/point")

    # Firebase & MQTT
    FIREBASE_PROJECT_ID: str = os.getenv("FIREBASE_PROJECT_ID", "")
    MQTT_BROKER: str = os.getenv("MQTT_BROKER", "broker.hivemq.com")
    MQTT_PORT: int = int(os.getenv("MQTT_PORT", "1883"))

    # Sensor configuration
    SENSOR_MODE: str = os.getenv("SENSOR_MODE", "simulation")  # simulation | real
    SENSOR_POLL_INTERVAL: int = int(os.getenv("SENSOR_POLL_INTERVAL", "5000"))  # ms
    SENSOR_OFFLINE_TIMEOUT: int = int(os.getenv("SENSOR_OFFLINE_TIMEOUT", "30000"))  # ms

    # ISRO Earth Observation & Climate Sources
    MOSDAC_USERNAME: str = os.getenv("MOSDAC_USERNAME", "")
    MOSDAC_PASSWORD: str = os.getenv("MOSDAC_PASSWORD", "")
    MOSDAC_BASE_URL: str = os.getenv("MOSDAC_BASE_URL", "https://mosdac.gov.in")
    BHOONIDHI_CLIENT_ID: str = os.getenv("BHOONIDHI_CLIENT_ID", "")
    BHOONIDHI_API_KEY: str = os.getenv("BHOONIDHI_API_KEY", "")
    BHOONIDHI_BASE_URL: str = os.getenv("BHOONIDHI_BASE_URL", "https://bhoonidhi.nrsc.gov.in")
    VEDAS_BASE_URL: str = os.getenv("VEDAS_BASE_URL", "https://vedas.sac.gov.in")
    BHUVAN_BASE_URL: str = os.getenv("BHUVAN_BASE_URL", "https://bhuvan.nrsc.gov.in")
    ISRO_STORAGE_DIR: str = os.getenv("ISRO_STORAGE_DIR", "storage/isro")

    class Config:
        case_sensitive = True
        env_file = str(Path(__file__).resolve().parents[2] / ".env")

    @model_validator(mode="after")
    def require_production_jwt_secret(self):
        if self.ENV.lower() in ("production", "prod") and (
            self.JWT_SECRET == "local-development-only-change-before-deploy"
            or len(self.JWT_SECRET) < 32
            or "your_" in self.JWT_SECRET.lower()
            or "replace-" in self.JWT_SECRET.lower()
        ):
            raise ValueError(
                "Set a unique JWT_SECRET of at least 32 characters in production."
            )
        return self

settings = Settings()

