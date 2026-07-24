from fastapi.testclient import TestClient

from app.main import app


client = TestClient(app)


def test_health():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"


def test_dashboard_shape():
    response = client.get("/dashboard")
    assert response.status_code == 200
    payload = response.json()
    assert "kpis" in payload
    assert "firs" in payload


def test_chat_round_trip():
    response = client.post("/chat", json={"message": "Show cybercrime hotspots", "language": "EN"})
    assert response.status_code == 200
    payload = response.json()
    assert payload["role"] == "ai"
    assert "meta" in payload
