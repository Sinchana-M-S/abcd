"""
Agentic Contract Shield — FastAPI Backend (V2.0)
"""
import io
import logging
import os
from datetime import datetime, timezone
from pathlib import Path
from docx import Document
from fastapi import UploadFile, File

MAX_DOC_CHARS = 50000

from fastapi import FastAPI, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field
from pypdf import PdfReader, PdfWriter
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import letter

logger = logging.getLogger(__name__)

from groq import AuthenticationError as GroqAuthError
from agents import configure_groq, run_analyzer_agent, run_negotiator_agent

GROQ_ERROR_MSG = (
    "Groq API key is missing or invalid. "
    "Add a valid GROQ_API_KEY to .env.local in the project root (parent of agentic-shield), "
    "then restart the server. Get a key at https://console.groq.com"
)
from db import (
    db, get_gridfs, initialize_mongodb,
    is_mongodb_available, get_available_loan_types,
    get_loan_document_metadata, get_loan_pdf_file,
    store_signed_application,
)
from loan_templates import LOAN_TEMPLATES

# Load environment variables: project root .env and .env.local, then agentic-shield/.env
from dotenv import load_dotenv
_root = Path(__file__).resolve().parent.parent
_local_env = Path(__file__).resolve().parent / ".env"
load_dotenv(dotenv_path=_root / ".env")
load_dotenv(dotenv_path=_root / ".env.local")
load_dotenv(dotenv_path=_local_env)

GROQ_API_KEY = os.getenv("GROQ_API_KEY")
if GROQ_API_KEY:
    configure_groq(GROQ_API_KEY)
else:
    logger.warning(
        "GROQ_API_KEY not set. Add it to agentic-shield/.env (copy from .env.example) or project root .env. Get a key at https://console.groq.com"
    )

app = FastAPI(title="Agentic Contract Shield v2.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def startup_event():
    await initialize_mongodb()


# --- Pydantic Models ---
class AnalyzeRequest(BaseModel):
    document: str = Field(..., min_length=10)


class RedFlag(BaseModel):
    title: str
    description: str
    severity: str
    gdprArticle: str | None = None


class AnalyzeResponse(BaseModel):
    flags: list[RedFlag]
    email: str


class LoanAnalyzeResponse(BaseModel):
    flags: list[RedFlag]
    email: str
    contractText: str


class LoanUserData(BaseModel):
    fullName: str
    email: str
    address: str
    annualIncome: str
    loanAmount: str
    loanDuration: str
    employmentType: str = "Full-Time"


class LoanApplicationRequest(BaseModel):
    loanType: str
    userData: LoanUserData


# --- Existing Endpoint (UNTOUCHED) ---

@app.post("/analyze", response_model=AnalyzeResponse)
async def analyze_text(request: AnalyzeRequest):
    try:
        flags = run_analyzer_agent(request.document)
        email = run_negotiator_agent(flags)
    except (RuntimeError, GroqAuthError) as e:
        logger.warning("Groq API error in /analyze: %s", e)
        raise HTTPException(status_code=503, detail=GROQ_ERROR_MSG)
    return AnalyzeResponse(flags=[RedFlag(**f) for f in flags], email=email)


# --- Loan Endpoints ---

@app.get("/loans")
async def get_loans():
    """GET list of loans from MongoDB or fallback to templates."""
    if await is_mongodb_available():
        types = await get_available_loan_types()
        if types:
            return [{"loan_type": t} for t in types]
    return [{"loan_type": lt} for lt in LOAN_TEMPLATES.keys()]


@app.get("/loan-document/{loan_type}")
async def get_loan_document(loan_type: str):
    """Fetch PDF from GridFS and stream it to the frontend."""
    if not await is_mongodb_available():
        raise HTTPException(status_code=503, detail="MongoDB not available.")

    meta = await get_loan_document_metadata(loan_type)
    if not meta:
        raise HTTPException(status_code=404, detail="Loan template not seeded.")

    file_id = meta.get("file_id")
    if not file_id:
        raise HTTPException(status_code=500, detail="Loan metadata is missing file_id.")

    pdf_bytes = await get_loan_pdf_file(file_id)
    if not pdf_bytes:
        raise HTTPException(status_code=500, detail="Failed to read PDF from GridFS.")

    return StreamingResponse(
        io.BytesIO(pdf_bytes),
        media_type="application/pdf",
        headers={"Content-Disposition": f"inline; filename={meta.get('filename', 'document.pdf')}"}
    )


@app.post("/analyze-loan/{loan_type}", response_model=LoanAnalyzeResponse)
async def analyze_loan_by_type(loan_type: str):
    """Pipeline: Fetch PDF -> Extract Text -> Run AI Analysis."""
    meta = await get_loan_document_metadata(loan_type)
    contract_text = ""

    if meta and meta.get("file_id"):
        try:
            pdf_bytes = await get_loan_pdf_file(meta["file_id"])
            if pdf_bytes:
                pdf = PdfReader(io.BytesIO(pdf_bytes))
                for page in pdf.pages:
                    contract_text += page.extract_text() or ""
        except Exception as exc:
            logger.warning("PDF extraction failed for %s: %s", loan_type, exc)

    if not contract_text:
        # Fallback to local templates
        contract_text = LOAN_TEMPLATES.get(loan_type, "")

    if not contract_text:
        raise HTTPException(status_code=404, detail="Contract content could not be retrieved.")

    try:
        flags = run_analyzer_agent(contract_text)
        email = run_negotiator_agent(flags)
    except (RuntimeError, GroqAuthError) as e:
        logger.warning("Groq API error in /analyze-loan: %s", e)
        raise HTTPException(status_code=503, detail=GROQ_ERROR_MSG)

    return LoanAnalyzeResponse(
        flags=[RedFlag(**f) for f in flags],
        email=email,
        contractText=contract_text
    )

@app.post("/analyze-file", response_model=AnalyzeResponse)
async def analyze_file(file: UploadFile = File(...)):
    """
    Upload a file (.txt, .pdf, .docx),
    extract text,
    run analyzer + negotiator,
    return same structure as /analyze.
    """

    if not file.filename:
        raise HTTPException(status_code=400, detail="No file uploaded.")

    filename = file.filename.lower()

    try:
        content = await file.read()

        extracted_text = ""

        # ---- TXT ----
        if filename.endswith(".txt"):
            extracted_text = content.decode("utf-8", errors="ignore")

        # ---- PDF ----
        elif filename.endswith(".pdf"):
            pdf = PdfReader(io.BytesIO(content))
            for page in pdf.pages:
                extracted_text += page.extract_text() or ""

        # ---- DOCX ----
        elif filename.endswith(".docx"):
            doc = Document(io.BytesIO(content))
            for para in doc.paragraphs:
                extracted_text += para.text + "\n"

        else:
            raise HTTPException(status_code=400, detail="Unsupported file type. Use .txt, .pdf, or .docx")

        if not extracted_text.strip():
            raise HTTPException(status_code=400, detail="Could not extract readable text from file.")

        # ---- Size Protection ----
        if len(extracted_text) > MAX_DOC_CHARS:
            raise HTTPException(status_code=413, detail="Document too large (max 50,000 characters).")

        # ---- Run Agents ----
        try:
            flags = run_analyzer_agent(extracted_text)
            email = run_negotiator_agent(flags)
        except (RuntimeError, GroqAuthError) as e:
            logger.warning("Groq API error in /analyze-file: %s", e)
            raise HTTPException(status_code=503, detail=GROQ_ERROR_MSG)

        return AnalyzeResponse(
            flags=[RedFlag(**f) for f in flags],
            email=email
        )

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"File analysis failed: {e}")
        raise HTTPException(status_code=500, detail="Failed to process uploaded file.")

@app.post("/submit-loan-application")
async def submit_loan_application(request: LoanApplicationRequest):
    """Generate a signed PDF with user data overlay and store in MongoDB."""
    if not await is_mongodb_available():
        raise HTTPException(status_code=503, detail="MongoDB not available.")

    try:
        # Fetch original template PDF
        meta = await get_loan_document_metadata(request.loanType)
        original_pdf_bytes = b""
        if meta and meta.get("file_id"):
            original_pdf_bytes = await get_loan_pdf_file(meta["file_id"])

        # Generate overlay PDF with user data
        user_data_dict = request.userData.model_dump()
        signed_pdf_bytes = _generate_signed_pdf(original_pdf_bytes, request.loanType, request.userData)

        # Store in GridFS + signed_documents collection
        app_id = await store_signed_application(
            request.loanType,
            user_data_dict,
            signed_pdf_bytes,
        )

        return {"success": True, "applicationId": app_id}
    except HTTPException:
        raise
    except Exception as exc:
        logger.error("Loan application submission failed: %s", exc)
        raise HTTPException(status_code=500, detail="Failed to process loan application.")


def _generate_signed_pdf(original_pdf_bytes: bytes, loan_type: str, user_data: LoanUserData) -> bytes:
    """Create a PDF with user data overlaid on the first page of the original template."""
    # Determine page size from original PDF, fallback to US Letter
    page_size = letter
    reader = None
    if original_pdf_bytes:
        try:
            reader = PdfReader(io.BytesIO(original_pdf_bytes))
            first = reader.pages[0]
            page_size = (float(first.mediabox.width), float(first.mediabox.height))
        except Exception:
            reader = None

    w, h = page_size

    # Create overlay with user details
    overlay_buf = io.BytesIO()
    c = canvas.Canvas(overlay_buf, pagesize=page_size)

    # Draw user data block at top of page
    y = h - 60
    c.setFont("Helvetica-Bold", 14)
    c.drawString(50, y, f"{loan_type} - Signed Application")
    y -= 30
    c.setFont("Helvetica", 10)
    fields = [
        ("Full Name", user_data.fullName),
        ("Email", user_data.email),
        ("Address", user_data.address),
        ("Annual Income", f"${user_data.annualIncome}"),
        ("Loan Amount", f"${user_data.loanAmount}"),
        ("Loan Duration", f"{user_data.loanDuration} years"),
        ("Employment Type", user_data.employmentType),
    ]
    for label, value in fields:
        c.drawString(50, y, f"{label}: {value}")
        y -= 18

    # Signature line
    y -= 20
    c.setFont("Helvetica-Bold", 11)
    c.drawString(50, y, f"Signed by: {user_data.fullName}")
    y -= 16
    c.setFont("Helvetica", 9)
    c.drawString(50, y, f"Date: {datetime.now(timezone.utc).strftime('%Y-%m-%d %H:%M UTC')}")

    c.save()
    overlay_buf.seek(0)

    # Merge overlay onto original PDF
    writer = PdfWriter()

    if reader and reader.pages:
        overlay_reader = PdfReader(overlay_buf)
        overlay_page = overlay_reader.pages[0]

        # Merge overlay onto first page
        first_page = reader.pages[0]
        first_page.merge_page(overlay_page)
        writer.add_page(first_page)

        # Add remaining pages as-is
        for page in reader.pages[1:]:
            writer.add_page(page)
    else:
        # No original PDF — just use the overlay as standalone
        overlay_reader = PdfReader(overlay_buf)
        for page in overlay_reader.pages:
            writer.add_page(page)

    output = io.BytesIO()
    writer.write(output)
    return output.getvalue()


@app.get("/health")
async def health():
    return {"status": "online", "mongo": await is_mongodb_available()}