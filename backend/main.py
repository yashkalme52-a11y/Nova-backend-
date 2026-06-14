from fastapi import FastAPI, UploadFile, File, BackgroundTasks, Depends, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
import os
import uuid
import shutil
from . import models, database, tasks, middleware
from .database import engine, get_db

models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="CloudAI PDF API")

app.add_middleware(middleware.RateLimitMiddleware, max_requests=60, window_seconds=60)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = "uploads"
PROCESSED_DIR = "processed"

@app.post("/upload")
async def upload_file(file: UploadFile = File(...), db: Session = Depends(get_db)):
    file_id = str(uuid.uuid4())
    ext = os.path.splitext(file.filename)[1]
    input_filename = f"{file_id}{ext}"
    input_path = os.path.join(UPLOAD_DIR, input_filename)

    with open(input_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    output_filename = f"{file_id}.pdf"

    # Trigger background task
    task = tasks.process_conversion.delay(input_path, output_filename)

    return {"job_id": task.id, "filename": file.filename}

@app.get("/status/{job_id}")
async def get_status(job_id: str):
    task_result = tasks.celery_app.AsyncResult(job_id)
    return {
        "job_id": job_id,
        "status": task_result.status,
        "result": task_result.result if task_result.ready() else None
    }

@app.get("/download/{filename}")
async def download_file(filename: str):
    file_path = os.path.join(PROCESSED_DIR, filename)
    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="File not found")
    return FileResponse(file_path, filename=filename)

@app.get("/usage")
async def get_usage(user_id: int = 1, db: Session = Depends(get_db)):
    # Mock usage data for now
    return {
        "mbs_processed": 125.5,
        "total_conversions": 42,
        "subscription_tier": "Free"
    }

@app.get("/history")
async def get_history(user_id: int = 1, db: Session = Depends(get_db)):
    # Mock history
    return [
        {"id": 1, "filename": "Project_Proposal.docx", "date": "2024-05-20", "type": "PDF Conversion"},
        {"id": 2, "filename": "Invoice_May.pdf", "date": "2024-05-18", "type": "Compression"},
    ]

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
