from fastapi import APIRouter
from app.api.routes import (
    auth,
    users,
    climate,
    weather,
    sensors,
    predictions,
    verification,
    chatbot,
    notifications,
    digital_twin,
    nasa,
    isro,
    agriculture,
)

api_router = APIRouter()

api_router.include_router(auth.router, prefix="/auth", tags=["Auth"])
api_router.include_router(users.router, prefix="/users", tags=["Users"])
api_router.include_router(climate.router, prefix="/climate", tags=["Climate"])
api_router.include_router(weather.router, prefix="/weather", tags=["Weather"])
api_router.include_router(sensors.router, prefix="/sensors", tags=["Sensors"])
api_router.include_router(predictions.router, prefix="/predictions", tags=["Predictions"])
api_router.include_router(verification.router, prefix="/verification", tags=["Verification"])
api_router.include_router(chatbot.router, prefix="/chatbot", tags=["Chatbot"])
api_router.include_router(notifications.router, prefix="/notifications", tags=["Notifications"])
api_router.include_router(digital_twin.router, prefix="/digital-twin", tags=["Digital Twin"])
api_router.include_router(nasa.router, prefix="/nasa", tags=["NASA POWER"])
api_router.include_router(isro.router, prefix="/isro", tags=["ISRO Earth Observation"])
api_router.include_router(agriculture.router, prefix="/agriculture", tags=["Precision Agriculture & History"])
