from celery import Celery
import os
import time
from .utils import convert_to_pdf, perform_ocr, compress_pdf, merge_pdfs
from .database import SessionLocal
from .models import FileRecord
import shutil

CELERY_BROKER_URL = os.environ.get("CELERY_BROKER_URL", "redis://localhost:6379/0")
CELERY_RESULT_BACKEND = os.environ.get("CELERY_RESULT_BACKEND", "redis://localhost:6379/0")

celery_app = Celery("tasks", broker=CELERY_BROKER_URL, backend=CELERY_RESULT_BACKEND)

UPLOAD_DIR = "uploads"
PROCESSED_DIR = "processed"

os.makedirs(UPLOAD_DIR, exist_ok=True)
os.makedirs(PROCESSED_DIR, exist_ok=True)

@celery_app.task(name="process_conversion")
def process_conversion(input_path, output_filename):
    output_path = os.path.join(PROCESSED_DIR, output_filename)
    # Simulate heavy processing
    time.sleep(2)

    ext = os.path.splitext(input_path)[1].lower()
    if ext in [".docx", ".doc", ".xlsx", ".pptx"]:
        pdf_output = convert_to_pdf(input_path, PROCESSED_DIR)
        os.rename(pdf_output, output_path)
    elif ext == ".pdf":
        compress_pdf(input_path, output_path)
    else:
        # Fallback/Default for other files (like txt) for testing purposes
        # In a real app, we'd handle more types or return error
        shutil.copy(input_path, output_path)

    return {"status": "completed", "output_file": output_filename}

@celery_app.task(name="cleanup_files")
def cleanup_files():
    """Wipe files older than 1 hour."""
    now = time.time()
    for folder in [UPLOAD_DIR, PROCESSED_DIR]:
        for f in os.listdir(folder):
            f_path = os.path.join(folder, f)
            if os.stat(f_path).st_mtime < now - 3600:
                if os.path.isfile(f_path):
                    os.remove(f_path)
                elif os.path.isdir(f_path):
                    shutil.rmtree(f_path)
