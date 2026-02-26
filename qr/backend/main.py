import os
from dotenv import load_dotenv

load_dotenv()

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from models import QRScanRequest, QRScanResponse
from qr_shield import run_rule_based_analysis, RISK_ORDER
from ai_service import analyze_with_groq
from safe_browsing import check_safe_browsing
from db import store_scan_result

app = FastAPI(
    title="ApexBank AI QR Shield",
    description="Malicious QR Code Detection Engine",
    version="2.0.0",
)

# CORS — allow all origins for development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
async def health_check():
    return {
        "status": "online",
        "service": "ApexBank AI QR Shield",
        "version": "2.0.0",
    }


@app.post("/scan-qr", response_model=QRScanResponse)
async def scan_qr(request: QRScanRequest):
    """
    Scan a QR code payload for security threats.

    Runs 5 analysis layers (priority order):
    1. Payload sanitization (XSS, injection) → HIGH override
    2. URL & domain validation (phishing, typosquatting) → HIGH override
    3. UPI consistency check (merchant verification) → MEDIUM
    4. Google Safe Browsing API (threat intelligence) → HIGH override
    5. Groq AI risk analysis (cybersecurity reasoning)
    """
    import asyncio

    qr_content = request.qr_content.strip()

    if not qr_content:
        raise HTTPException(status_code=400, detail="QR content cannot be empty.")

    if len(qr_content) > 5000:
        raise HTTPException(status_code=400, detail="QR content exceeds maximum length of 5000 characters.")

    # Layer 1–3: Rule-based analysis
    rule_result = run_rule_based_analysis(qr_content)

    # Layer 4 + 5: Run Safe Browsing and AI concurrently for speed
    sb_result, ai_result = await asyncio.gather(
        check_safe_browsing(qr_content),
        analyze_with_groq(qr_content),
    )

    # ── Priority-based decision logic ──
    # Priority 1: If pattern/rule-based flagged HIGH → use it
    if rule_result["risk_level"] == "HIGH":
        final_result = rule_result
        final_result["source"] = "PATTERN"

    # Priority 2: If Safe Browsing flagged → override to HIGH
    elif sb_result:
        final_result = sb_result
        # Append rule-based context if present
        if rule_result["explanation"] and "No suspicious patterns" not in rule_result["explanation"]:
            final_result["explanation"] += f" | Rule-based findings: {rule_result['explanation']}"

    # Priority 3: UPI mismatch (rule result is MEDIUM from UPI check)
    elif rule_result["risk_level"] == "MEDIUM":
        final_result = rule_result
        final_result["source"] = "UPI_CHECK"

    # Priority 4: AI result (if available and higher than LOW)
    elif ai_result and RISK_ORDER.get(ai_result["risk_level"], 0) > RISK_ORDER.get(rule_result["risk_level"], 0):
        final_result = ai_result
        final_result["source"] = "AI"
        if rule_result["explanation"] and "No suspicious patterns" not in rule_result["explanation"]:
            final_result["explanation"] += f" | Rule-based findings: {rule_result['explanation']}"

    # Priority 5: AI result matches rule-based (both LOW or AI available)
    elif ai_result:
        final_result = ai_result
        final_result["source"] = "AI"

    # Fallback: rule-based only
    else:
        final_result = rule_result
        final_result["source"] = "PATTERN"

    # Store in MongoDB (fire-and-forget, don't block response)
    await store_scan_result(
        user_id=request.user_id or "anonymous",
        qr_content=qr_content,
        risk_level=final_result["risk_level"],
        recommended_action=final_result["recommended_action"],
        explanation=final_result["explanation"],
        source=final_result.get("source", "PATTERN"),
    )

    return QRScanResponse(
        qr_safe=final_result["qr_safe"],
        risk_level=final_result["risk_level"],
        explanation=final_result["explanation"],
        recommended_action=final_result["recommended_action"],
        source=final_result.get("source", "PATTERN"),
    )


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
