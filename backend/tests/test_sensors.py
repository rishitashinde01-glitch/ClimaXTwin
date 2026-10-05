from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_sensor_ingestion_and_list():
    response = client.get("/api/sensors")
    assert response.status_code == 200
    assert isinstance(response.json(), list)
