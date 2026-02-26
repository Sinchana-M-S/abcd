"""
MongoDB helper module for Agentic Contract Shield.
Provides async MongoDB + GridFS access via Motor.
Gracefully degrades if MongoDB is not available.
"""

import os
from datetime import datetime, timezone
from bson import ObjectId
from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorGridFSBucket

# Module-level state
db = None
_client = None
_gridfs = None


def get_gridfs():
    return _gridfs


async def initialize_mongodb():
    """Connect to MongoDB + initialize GridFS. Silently fails if Mongo is down."""
    global db, _client, _gridfs
    mongo_uri = os.getenv("MONGO_URI", "mongodb://localhost:27017")
    db_name = os.getenv("MONGO_DB_NAME", "agentic_shield")
    try:
        _client = AsyncIOMotorClient(mongo_uri, serverSelectionTimeoutMS=3000)
        await _client.admin.command("ping")
        db = _client[db_name]
        _gridfs = AsyncIOMotorGridFSBucket(db)
        print(f"[OK] Connected to MongoDB at {mongo_uri}, database: {db_name}")
    except Exception as e:
        print(f"[WARN] MongoDB not available ({e}). Running in template-only mode.")
        db = None
        _client = None
        _gridfs = None


async def is_mongodb_available() -> bool:
    """Check if MongoDB connection is alive."""
    if _client is None:
        return False
    try:
        await _client.admin.command("ping")
        return True
    except Exception:
        return False


async def get_available_loan_types() -> list[str]:
    """Return distinct loan types stored in the loan_documents collection."""
    if db is None:
        return []
    try:
        return await db["loan_documents"].distinct("loan_type")
    except Exception:
        return []


async def get_loan_document_metadata(loan_type: str) -> dict | None:
    """Fetch metadata (including GridFS file_id) for a given loan type."""
    if db is None:
        return None
    try:
        return await db["loan_documents"].find_one({"loan_type": loan_type})
    except Exception:
        return None


async def get_loan_pdf_file(file_id) -> bytes:
    """Download a PDF from GridFS by its file_id."""
    if _gridfs is None:
        return b""
    try:
        stream = await _gridfs.open_download_stream(
            ObjectId(file_id) if isinstance(file_id, str) else file_id
        )
        return await stream.read()
    except Exception:
        return b""


async def store_signed_application(loan_type: str, user_data: dict, pdf_bytes: bytes) -> str:
    """Store a signed loan application in MongoDB + GridFS. Returns the application ID."""
    if db is None or _gridfs is None:
        raise RuntimeError("MongoDB is not available for storing signed applications.")
    # Store the generated PDF in GridFS
    file_id = await _gridfs.upload_from_stream(
        f"signed_{loan_type}.pdf",
        pdf_bytes,
        metadata={"loan_type": loan_type, "signed": True},
    )
    # Store metadata in signed_documents collection
    result = await db["signed_documents"].insert_one({
        "loan_type": loan_type,
        "user_data": user_data,
        "generated_pdf_file_id": file_id,
        "created_at": datetime.now(timezone.utc),
    })
    return str(result.inserted_id)
