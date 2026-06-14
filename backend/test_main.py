from fastapi.testclient import TestClient
from backend.main import app
import os

client = TestClient(app)

def test_usage_endpoint():
    response = client.get("/usage")
    assert response.status_code == 200
    assert "mbs_processed" in response.json()

def test_history_endpoint():
    response = client.get("/history")
    assert response.status_code == 200
    assert isinstance(response.json(), list)

def test_upload_endpoint():
    # Test uploading a small text file
    with open("test_upload.txt", "w") as f:
        f.write("test content")

    with open("test_upload.txt", "rb") as f:
        response = client.post("/upload", files={"file": ("test_upload.txt", f, "text/plain")})

    assert response.status_code == 200
    assert "job_id" in response.json()
    os.remove("test_upload.txt")

def test_status_endpoint_invalid_id():
    response = client.get("/status/invalid-id")
    assert response.status_code == 200
    assert response.json()["status"] == "PENDING" # Celery returns PENDING for unknown IDs
