import os
from motor.motor_asyncio import AsyncIOMotorClient
from bson import ObjectId
from dotenv import load_dotenv

load_dotenv()

MONGODB_URL = os.getenv("MONGODB_URL", "mongodb://localhost:27017")
DB_NAME = os.getenv("DB_NAME", "apexbank")

client = AsyncIOMotorClient(MONGODB_URL)
db = client[DB_NAME]

# Collections
users_collection = db["users"]
transactions_collection = db["transactions"]


def _serialize_doc(doc: dict | None) -> dict | None:
    """Convert MongoDB ObjectId fields to strings for JSON safety."""
    if doc is None:
        return None
    if "_id" in doc:
        doc["_id"] = str(doc["_id"])
    return doc


async def get_user(user_id: str) -> dict | None:
    """Get user document by user_id string."""
    doc = await users_collection.find_one({"user_id": user_id})
    return _serialize_doc(doc)


async def create_default_user(user_id: str) -> dict:
    """Create a new user with zero balances."""
    user = {
        "user_id": user_id,
        "monthly_income": 0,
        "tax_balance": 0,
        "emergency_balance": 0,
        "investment_balance": 0,
        "spend_balance": 0,
        "total_income_added": 0,
    }
    result = await users_collection.insert_one(user)
    # insert_one mutates the dict and adds _id — serialize it
    user["_id"] = str(result.inserted_id)
    return user


async def get_or_create_user(user_id: str) -> dict:
    """Get existing user or create default."""
    user = await get_user(user_id)
    if not user:
        user = await create_default_user(user_id)
    return user


async def update_user_balances(user_id: str, update_fields: dict):
    """Update user balance fields."""
    await users_collection.update_one(
        {"user_id": user_id},
        {"$set": update_fields}
    )


async def store_transaction(user_id: str, transaction: dict):
    """
    Store a transaction document.
    Makes a copy to avoid mutating the caller's dict with ObjectId.
    """
    doc = {**transaction, "user_id": user_id}
    await transactions_collection.insert_one(doc)


async def get_transactions(user_id: str, limit: int = 20) -> list:
    """Get recent transactions for a user, ObjectId-safe."""
    cursor = transactions_collection.find(
        {"user_id": user_id}
    ).sort("timestamp", -1).limit(limit)
    txns = []
    async for doc in cursor:
        doc["_id"] = str(doc["_id"])
        txns.append(doc)
    return txns


async def get_high_risk_transaction_count(user_id: str) -> int:
    """Count transactions with risk_score >= 60."""
    return await transactions_collection.count_documents(
        {"user_id": user_id, "risk_score": {"$gte": 60}}
    )
