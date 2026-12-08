from fastapi.testclient import TestClient
from app.main import app


def test_health_and_future_endpoint() -> None:
    client = TestClient(app)
    assert client.get("/api/health").status_code == 200
    assert client.get("/api/evacuation/state").status_code == 501


def test_local_vite_origin_is_allowed() -> None:
    client = TestClient(app)
    response = client.options(
        "/api/simulation/start",
        headers={
            "Origin": "http://localhost:5174",
            "Access-Control-Request-Method": "POST",
        },
    )
    assert response.status_code == 200
    assert response.headers["access-control-allow-origin"] == "http://localhost:5174"
