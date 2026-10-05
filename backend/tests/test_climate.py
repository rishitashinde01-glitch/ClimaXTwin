from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_get_current_climate():
    response = client.get("/api/climate/current")
    assert response.status_code == 200
    data = response.json()
    assert "temperature" in data
    assert "humidity" in data
