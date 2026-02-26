from pydantic import BaseModel
from typing import Literal, Optional
from datetime import datetime


class QRScanRequest(BaseModel):
    qr_content: str
    user_id: Optional[str] = "anonymous"


class QRScanResponse(BaseModel):
    qr_safe: bool
    risk_level: Literal["LOW", "MEDIUM", "HIGH"]
    explanation: str
    recommended_action: Literal["ALLOW", "WARN", "BLOCK"]
    source: Literal["PATTERN", "SAFE_BROWSING", "UPI_CHECK", "AI"] = "PATTERN"


class QRScanRecord(BaseModel):
    user_id: str
    qr_content: str
    risk_level: str
    recommended_action: str
    explanation: str
    source: str
    timestamp: datetime
