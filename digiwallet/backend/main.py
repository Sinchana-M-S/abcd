import json
import re
from datetime import datetime, timezone
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from db import (
    get_or_create_user,
    update_user_balances,
    store_transaction,
    get_transactions,
    get_high_risk_transaction_count,
)
from ai_service import ask_groq, ask_groq_json
from risk_engine import calculate_base_risk
from subscription_engine import detect_subscriptions_fallback
from health_engine import calculate_health_score

app = FastAPI(title="ApexBank API", version="1.0.0")

# CORS — allow frontend dev server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ─── Request Models ───────────────────────────────────────────────

class IncomeRequest(BaseModel):
    amount: float


class TransactionRequest(BaseModel):
    amount: float
    category: str = "general"
    merchant: str = "Unknown"
    description: str = ""


# ─── Helper ───────────────────────────────────────────────────────

def clean_user(user: dict) -> dict:
    """
    Return a copy of the user dict without _id.
    Never mutate the original—callers may still need it.
    """
    return {k: v for k, v in user.items() if k != "_id"}


def _safe_parse_groq_json(raw: str) -> dict | None:
    """
    Robustly extract a JSON object from a Groq response string.
    Handles:
      - Pure JSON
      - JSON wrapped in ```json ... ``` fences
      - JSON embedded in prose (finds first { ... } block)
    Returns None if parsing fails.
    """
    text = raw.strip()

    # Attempt 1: direct parse
    try:
        return json.loads(text)
    except (json.JSONDecodeError, TypeError):
        pass

    # Attempt 2: strip markdown fences
    if "```" in text:
        fence_match = re.search(r"```(?:json)?\s*\n?(.*?)```", text, re.DOTALL)
        if fence_match:
            try:
                return json.loads(fence_match.group(1).strip())
            except (json.JSONDecodeError, TypeError):
                pass

    # Attempt 3: find first { ... } or [ ... ] block
    brace_match = re.search(r"(\{.*\})", text, re.DOTALL)
    if brace_match:
        try:
            return json.loads(brace_match.group(1))
        except (json.JSONDecodeError, TypeError):
            pass

    return None


def _safe_parse_groq_json_array(raw: str) -> list | None:
    """
    Like _safe_parse_groq_json but expects a JSON array.
    Returns None if parsing fails or result isn't a list.
    """
    text = raw.strip()

    # Attempt 1: direct parse
    try:
        result = json.loads(text)
        if isinstance(result, list):
            return result
    except (json.JSONDecodeError, TypeError):
        pass

    # Attempt 2: strip markdown fences
    if "```" in text:
        fence_match = re.search(r"```(?:json)?\s*\n?(.*?)```", text, re.DOTALL)
        if fence_match:
            try:
                result = json.loads(fence_match.group(1).strip())
                if isinstance(result, list):
                    return result
            except (json.JSONDecodeError, TypeError):
                pass

    # Attempt 3: find first [ ... ] block
    bracket_match = re.search(r"(\[.*\])", text, re.DOTALL)
    if bracket_match:
        try:
            result = json.loads(bracket_match.group(1))
            if isinstance(result, list):
                return result
        except (json.JSONDecodeError, TypeError):
            pass

    return None


# ─── Endpoints ────────────────────────────────────────────────────

@app.get("/")
async def root():
    return {"message": "ApexBank API is running", "version": "1.0.0"}


@app.get("/user/{user_id}")
async def get_user_profile(user_id: str):
    """Get user profile and current balances."""
    user = await get_or_create_user(user_id)
    return clean_user(user)


# ─── 1. Smart Tax Bucket System ──────────────────────────────────

@app.post("/add-income/{user_id}")
async def add_income(user_id: str, req: IncomeRequest):
    """
    Split income into 4 buckets:
    20% → tax, 10% → emergency, 15% → investment, 55% → spend
    Then get AI advice on the allocation.
    """
    if req.amount <= 0:
        raise HTTPException(status_code=400, detail="Amount must be positive")

    user = await get_or_create_user(user_id)

    # Calculate splits
    tax_add = round(req.amount * 0.20, 2)
    emergency_add = round(req.amount * 0.10, 2)
    investment_add = round(req.amount * 0.15, 2)
    spend_add = round(req.amount * 0.55, 2)

    # Update balances
    updated = {
        "monthly_income": req.amount,
        "total_income_added": user.get("total_income_added", 0) + req.amount,
        "tax_balance": round(user.get("tax_balance", 0) + tax_add, 2),
        "emergency_balance": round(user.get("emergency_balance", 0) + emergency_add, 2),
        "investment_balance": round(user.get("investment_balance", 0) + investment_add, 2),
        "spend_balance": round(user.get("spend_balance", 0) + spend_add, 2),
    }
    await update_user_balances(user_id, updated)

    # Get AI advice
    prompt = (
        f"You are a financial advisor.\n"
        f"User monthly income: ${req.amount}\n"
        f"Current balances after split:\n"
        f"  Tax: ${updated['tax_balance']}\n"
        f"  Emergency: ${updated['emergency_balance']}\n"
        f"  Investment: ${updated['investment_balance']}\n"
        f"  Spending: ${updated['spend_balance']}\n"
        f"Is this 20/10/15/55 bucket allocation optimal?\n"
        f"Return 2 sentence advice."
    )
    ai_advice = await ask_groq(prompt, fallback="Your bucket allocation follows the recommended 20/10/15/55 split. Keep monitoring your spending vs savings ratio.")

    return {
        "updated_buckets": {
            "tax_balance": updated["tax_balance"],
            "emergency_balance": updated["emergency_balance"],
            "investment_balance": updated["investment_balance"],
            "spend_balance": updated["spend_balance"],
        },
        "split_breakdown": {
            "tax": tax_add,
            "emergency": emergency_add,
            "investment": investment_add,
            "spend": spend_add,
        },
        "monthly_income": req.amount,
        "ai_bucket_advice": ai_advice,
    }


# ─── 2. AI Financial Guardian ────────────────────────────────────

@app.post("/add-transaction/{user_id}")
async def add_transaction_endpoint(user_id: str, req: TransactionRequest):
    """
    Analyze transaction risk with rule engine + AI.
    Store transaction with AI explanation.
    """
    if req.amount <= 0:
        raise HTTPException(status_code=400, detail="Amount must be positive")

    user = await get_or_create_user(user_id)
    now = datetime.now(timezone.utc)
    hour = now.hour

    # Step 1: Rule-based risk score
    base_risk = calculate_base_risk(
        monthly_income=user.get("monthly_income", 0),
        spend_balance=user.get("spend_balance", 0),
        amount=req.amount,
        category=req.category,
        hour=hour,
    )

    # Step 2: AI analysis
    prompt = (
        f"You are a financial risk analyst.\n"
        f"Monthly income: ${user.get('monthly_income', 0)}\n"
        f"Current spend balance: ${user.get('spend_balance', 0)}\n"
        f"Transaction amount: ${req.amount}\n"
        f"Category: {req.category}\n"
        f"Time: {now.strftime('%H:%M')} UTC\n"
        f"Base risk score: {base_risk}/100\n\n"
        f"Explain the risk clearly.\n"
        f"Return ONLY a JSON object (no markdown, no extra text) with exactly these keys:\n"
        f'- "explanation": a clear 2-sentence risk explanation\n'
        f'- "recommendation": one of "PROCEED", "CAUTION", or "BLOCK"'
    )

    ai_raw = await ask_groq_json(
        prompt,
        fallback='{"explanation": "Risk analysis based on rule engine.", "recommendation": "PROCEED"}'
    )

    # Robust JSON parsing with multiple fallback strategies
    ai_data = _safe_parse_groq_json(ai_raw)

    if ai_data and isinstance(ai_data, dict):
        ai_explanation = str(ai_data.get("explanation", ai_raw))
        raw_rec = str(ai_data.get("recommendation", "PROCEED")).upper().strip()
        # Normalize recommendation to one of the 3 valid values
        if raw_rec in ("PROCEED", "CAUTION", "BLOCK"):
            ai_recommendation = raw_rec
        elif "BLOCK" in raw_rec:
            ai_recommendation = "BLOCK"
        elif "CAUTION" in raw_rec:
            ai_recommendation = "CAUTION"
        else:
            ai_recommendation = "PROCEED"
    else:
        # Complete fallback: use the raw text as explanation
        ai_explanation = ai_raw if ai_raw else "Risk analysis based on rule engine."
        if base_risk >= 60:
            ai_recommendation = "BLOCK"
        elif base_risk >= 30:
            ai_recommendation = "CAUTION"
        else:
            ai_recommendation = "PROCEED"

    should_block = ai_recommendation == "BLOCK" or base_risk >= 70

    # Store transaction (store_transaction copies the dict, safe from ObjectId mutation)
    txn_doc = {
        "amount": req.amount,
        "category": req.category,
        "merchant": req.merchant,
        "description": req.description,
        "risk_score": base_risk,
        "ai_explanation": ai_explanation,
        "ai_recommendation": ai_recommendation,
        "should_block": should_block,
        "timestamp": now.isoformat(),
    }
    await store_transaction(user_id, txn_doc)

    # Deduct from spend balance if not blocked
    if not should_block:
        new_spend = max(0, round(user.get("spend_balance", 0) - req.amount, 2))
        await update_user_balances(user_id, {"spend_balance": new_spend})

    return {
        "risk_score": base_risk,
        "ai_explanation": ai_explanation,
        "ai_recommendation": ai_recommendation,
        "should_block": should_block,
        "transaction": {
            "amount": req.amount,
            "category": req.category,
            "merchant": req.merchant,
            "timestamp": now.isoformat(),
        }
    }


# ─── 3. AI Subscription Detector ─────────────────────────────────

@app.get("/subscriptions/{user_id}")
async def get_subscriptions(user_id: str):
    """
    Detect recurring subscriptions from last 20 transactions.
    Uses Groq AI with fallback to frequency analysis.
    """
    transactions = await get_transactions(user_id, limit=20)

    if not transactions:
        return {"subscriptions": [], "source": "no_data"}

    # Try AI detection first
    txn_summary = "\n".join(
        f"- {t.get('merchant', 'Unknown')}: ${t.get('amount', 0)} ({t.get('category', 'general')})"
        for t in transactions
    )

    prompt = (
        f"Identify recurring subscription-like payments from these transactions:\n"
        f"{txn_summary}\n\n"
        f"Return ONLY a JSON array (no markdown, no extra text) with objects having these keys:\n"
        f'- "merchant": merchant name\n'
        f'- "amount": dollar amount (number)\n'
        f'- "reason": why this looks like a subscription\n'
        f"If no subscriptions found, return an empty array []."
    )

    ai_response = await ask_groq_json(prompt, fallback="FALLBACK")

    if ai_response != "FALLBACK":
        subs = _safe_parse_groq_json_array(ai_response)
        if subs is not None:
            # Validate each subscription has required fields
            valid_subs = []
            for s in subs:
                if isinstance(s, dict) and "merchant" in s:
                    valid_subs.append({
                        "merchant": str(s.get("merchant", "Unknown")),
                        "amount": float(s.get("amount", 0)),
                        "reason": str(s.get("reason", "Recurring payment detected")),
                    })
            return {"subscriptions": valid_subs, "source": "ai"}

    # Fallback to rule-based detection
    subs = detect_subscriptions_fallback(transactions)
    return {"subscriptions": subs, "source": "rule_based"}


# ─── 4. Financial Health Score ────────────────────────────────────

@app.get("/health-score/{user_id}")
async def get_health_score(user_id: str):
    """
    Calculate financial health score and get AI improvement advice.
    """
    user = await get_or_create_user(user_id)
    transactions = await get_transactions(user_id, limit=20)

    # Counts
    high_risk_count = await get_high_risk_transaction_count(user_id)
    subs_result = detect_subscriptions_fallback(transactions)
    subscription_count = len(subs_result)

    # Savings ratio: (emergency + investment) / total_income
    total_income = user.get("total_income_added", 0)
    if total_income > 0:
        savings = user.get("emergency_balance", 0) + user.get("investment_balance", 0)
        savings_ratio = savings / total_income
    else:
        savings_ratio = 0

    # Calculate score
    score = calculate_health_score(high_risk_count, subscription_count, savings_ratio)

    # AI advice
    prompt = (
        f"User financial health score is {score}/100.\n"
        f"High risk transactions: {high_risk_count}\n"
        f"Active subscriptions: {subscription_count}\n"
        f"Savings ratio: {savings_ratio:.1%}\n"
        f"Give 2 actionable improvements. Be concise."
    )
    ai_advice = await ask_groq(prompt, fallback="Focus on reducing discretionary spending and building your emergency fund to at least 3 months of expenses.")

    return {
        "health_score": score,
        "breakdown": {
            "high_risk_transactions": high_risk_count,
            "subscription_count": subscription_count,
            "savings_ratio": round(savings_ratio, 3),
        },
        "ai_advice": ai_advice,
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
