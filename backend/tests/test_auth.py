from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_auth_me_scaffold():
    response = client.get("/api/auth/me")
    assert response.status_code == 200
    data = response.json()
    assert "email" in data
