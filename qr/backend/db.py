import os
from motor.motor_asyncio import AsyncIOMotorClient
from datetime import datetime

_client = None
_db = None


def get_db():
    global _client, _db
    if _db is None:
        mongo_uri = os.getenv("MONGO_URI", "mongodb://localhost:27017")
        _client = AsyncIOMotorClient(mongo_uri)
        _db = _client["apexbank"]
    return _db


async def store_scan_result(
    user_id: str,
    qr_content: str,
    risk_level: str,
    recommended_action: str,
    explanation: str,
    source: str = "PATTERN",
) -> bool:
    """Store a scan result in MongoDB. Returns True on success, False on failure."""
    try:
        db = get_db()
        collection = db["qr_scans"]
        await collection.insert_one(
            {
                "user_id": user_id,
                "qr_content": qr_content,
                "risk_level": risk_level,
                "recommended_action": recommended_action,
                "explanation": explanation,
                "source": source,
                "timestamp": datetime.utcnow(),
            }
        )
        return True
    except Exception as e:
        print(f"[DB] Failed to store scan result: {e}")
        return False

