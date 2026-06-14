import os
import subprocess
import tempfile
from pathlib import Path
import pytesseract
from PIL import Image
from PyPDF2 import PdfReader, PdfWriter
import docx
import pdfplumber

def convert_to_pdf(input_path: str, output_dir: str) -> str:
    """Converts Word/Excel/PPT to PDF using LibreOffice headless mode."""
    command = [
        "libreoffice",
        "--headless",
        "--convert-to", "pdf",
        "--outdir", output_dir,
        input_path
    ]
    subprocess.run(command, check=True)

    # LibreOffice output filename is same as input with .pdf extension
    input_filename = Path(input_path).stem
    return os.path.join(output_dir, f"{input_filename}.pdf")

def perform_ocr(image_path: str) -> str:
    """Performs OCR on an image and returns text."""
    return pytesseract.image_to_string(Image.open(image_path))

def merge_pdfs(pdf_paths: list[str], output_path: str):
    """Merges multiple PDFs into one."""
    writer = PdfWriter()
    for path in pdf_paths:
        reader = PdfReader(path)
        for page in reader.pages:
            writer.add_page(page)
    with open(output_path, "wb") as f:
        writer.write(f)

def compress_pdf(input_path: str, output_path: str):
    """Simple PDF compression by re-writing with PyPDF2 (can be expanded)."""
    reader = PdfReader(input_path)
    writer = PdfWriter()
    for page in reader.pages:
        page.compress_content_streams()
        writer.add_page(page)
    with open(output_path, "wb") as f:
        writer.write(f)

def extract_text_from_pdf(pdf_path: str) -> str:
    """Extracts text from PDF using pdfplumber."""
    text = ""
    with pdfplumber.open(pdf_path) as pdf:
        for page in pdf.pages:
            text += page.extract_text() or ""
    return text
