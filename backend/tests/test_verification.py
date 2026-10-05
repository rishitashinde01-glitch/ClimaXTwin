from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_verification_status():
    response = client.get("/api/verification/status")
    assert response.status_code == 200
    data = response.json()
    assert "health_score" in data

def test_verification_range_check():
    response = client.post("/api/verification/check", json={"temperature": 150.0})
    assert response.status_code == 200
    assert response.json()["status"] == "INVALID"
