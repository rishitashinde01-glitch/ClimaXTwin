import logging
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from app.core.config import settings
from app.api.router import api_router
from app.database.init_db import init_db
from app.database.seed_db import seed_data

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("climaxtwin.backend")

app = FastAPI(
    title="ClimaXTwin API",
    description="Climate Digital Twin & Environmental Monitoring Platform REST API",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# Parse CORS Origins
if settings.CORS_ORIGINS == "*":
    origins = ["*"]
else:
    origins = [o.strip() for o in settings.CORS_ORIGINS.split(",") if o.strip()]
    if "capacitor://localhost" not in origins:
        origins.append("capacitor://localhost")
    if "http://localhost" not in origins:
        origins.append("http://localhost")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def startup_event():
    """Initialize database tables and seed initial telemetry data on backend launch."""
    try:
        init_db()
        seed_data()
        logger.info("Database initialized successfully.")
    except Exception as e:
        logger.error(f"Startup DB Initialization Notice ({type(e).__name__}): {e}")

@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error(f"Unhandled exception on {request.url}: {exc}", exc_info=True)
    return JSONResponse(
        status_code=500,
        content={"detail": "Internal server error. Please try again later.", "error_code": "SERVER_ERROR"}
    )

# Include API Router
app.include_router(api_router, prefix="/api")

@app.get("/", tags=["Health"])
@app.get("/health", tags=["Health"])
@app.get("/api/health", tags=["Health"])
def root_health_check():
    """
    System health check endpoint.
    Responds immediately without waiting on NASA, ISRO, Gemini, or external networks.
    """
    from app.database.database import db_status
    return {
        "status": "healthy",
        "service": "ClimaXTwin Backend API",
        "version": "1.0.0",
        "environment": settings.ENV,
        "database": {
            "configured": db_status.get("configured", False),
            "engine": db_status.get("engine", "unknown"),
            "connected": db_status.get("connected", False),
            "is_production": db_status.get("is_production", False),
            "status_message": db_status.get("message", "")
        }
    }



