"""
Seed Script — Upload loan PDFs into MongoDB GridFS.

Reads PDFs from the agentic-shield directory and inserts them into the
loan_documents collection with GridFS references.

Idempotent: safe to run multiple times (skips existing entries).

Usage:
    cd agentic-shield
    python seed_loans.py
"""

import os
import sys
from pathlib import Path
from dotenv import load_dotenv
from pymongo import MongoClient
from gridfs import GridFS

# Load .env.local from parent directory
env_path = Path(__file__).resolve().parent.parent / ".env.local"
load_dotenv(dotenv_path=env_path)

MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017")
DB_NAME = os.getenv("MONGO_DB_NAME", "agentic_shield")

# Mapping: filename -> loan_type key (snake_case identifiers)
PDF_DIR = Path(__file__).resolve().parent
LOAN_MAP = {
    "home loan.pdf": "home_loan",
    "car loan.pdf": "car_loan",
    "personal loan.pdf": "personal_loan",
    "education loan.pdf": "education_loan",
}


def seed():
    print(f"Connecting to MongoDB at {MONGO_URI}, database: {DB_NAME}")
    client = MongoClient(MONGO_URI, serverSelectionTimeoutMS=5000)

    try:
        client.admin.command("ping")
    except Exception as e:
        print(f"[ERROR] Cannot connect to MongoDB: {e}")
        print("Make sure MongoDB is running on", MONGO_URI)
        sys.exit(1)

    db = client[DB_NAME]
    fs = GridFS(db)
    collection = db["loan_documents"]

    if not PDF_DIR.exists():
        print(f"[ERROR] PDF directory not found: {PDF_DIR}")
        sys.exit(1)

    for filename, loan_type in LOAN_MAP.items():
        filepath = PDF_DIR / filename

        if not filepath.exists():
            print(f"[SKIP] File not found: {filepath}")
            continue

        # Check if already seeded (idempotent)
        existing = collection.find_one({"loan_type": loan_type})
        if existing:
            print(f"[SKIP] {loan_type} already exists in database (id: {existing['_id']})")
            continue

        # Read PDF and upload to GridFS
        pdf_bytes = filepath.read_bytes()
        file_id = fs.put(pdf_bytes, filename=filename, loan_type=loan_type)

        # Insert metadata document
        collection.insert_one({
            "loan_type": loan_type,
            "filename": filename,
            "file_id": file_id,
        })
        print(f"[OK] Uploaded {loan_type} -> GridFS file_id: {file_id}")

    print("\nSeed complete!")
    client.close()


if __name__ == "__main__":
    seed()
