import os
import json
import httpx
from typing import Optional


GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions"
GROQ_MODEL = "llama-3.1-8b-instant"


def _build_prompt(qr_content: str) -> str:
    return f"""You are a cybersecurity analyst specializing in QR code security.
Analyze this QR payload for potential threats:

QR CONTENT:
{qr_content}

Consider these threat vectors:
- Phishing URLs or fake login pages
- Malicious JavaScript injection
- Suspicious redirects or URL shorteners
- UPI payment fraud or merchant impersonation
- Data exfiltration attempts
- Social engineering tactics

Return ONLY valid JSON (no markdown, no code fences, no explanation outside JSON):
{{
  "risk_level": "LOW" or "MEDIUM" or "HIGH",
  "reason": "detailed explanation of findings",
  "recommended_action": "ALLOW" or "WARN" or "BLOCK"
}}"""


async def analyze_with_groq(qr_content: str) -> Optional[dict]:
    """
    Call Groq API for AI-powered QR content analysis.
    Returns parsed result dict or None on failure.
    """
    api_key = os.getenv("GROQ_API_KEY")
    if not api_key or api_key == "your_groq_api_key_here":
        print("[AI] GROQ_API_KEY not set. Falling back to rule-based analysis.")
        return None

    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json",
    }

    payload = {
        "model": GROQ_MODEL,
        "messages": [
            {
                "role": "system",
                "content": "You are a cybersecurity expert. Always respond with valid JSON only.",
            },
            {
                "role": "user",
                "content": _build_prompt(qr_content),
            },
        ],
        "temperature": 0.1,
        "max_tokens": 512,
    }

    try:
        async with httpx.AsyncClient(timeout=15.0) as client:
            response = await client.post(GROQ_API_URL, headers=headers, json=payload)
            response.raise_for_status()

            data = response.json()
            content = data["choices"][0]["message"]["content"].strip()

            # Try to extract JSON from the response
            # Sometimes LLMs wrap in ```json ... ```
            if content.startswith("```"):
                content = content.split("```")[1]
                if content.startswith("json"):
                    content = content[4:]
                content = content.strip()

            result = json.loads(content)

            # Validate expected fields
            risk_level = result.get("risk_level", "").upper()
            if risk_level not in ("LOW", "MEDIUM", "HIGH"):
                print(f"[AI] Invalid risk_level from Groq: {risk_level}")
                return None

            action = result.get("recommended_action", "").upper()
            if action not in ("ALLOW", "WARN", "BLOCK"):
                action_map = {"LOW": "ALLOW", "MEDIUM": "WARN", "HIGH": "BLOCK"}
                action = action_map.get(risk_level, "WARN")

            return {
                "risk_level": risk_level,
                "explanation": result.get("reason", "AI analysis completed."),
                "recommended_action": action,
                "qr_safe": risk_level == "LOW",
            }

    except httpx.HTTPStatusError as e:
        print(f"[AI] Groq API HTTP error: {e.response.status_code} — {e.response.text[:200]}")
        return None
    except json.JSONDecodeError as e:
        print(f"[AI] Failed to parse Groq response as JSON: {e}")
        return None
    except Exception as e:
        print(f"[AI] Groq analysis failed: {e}")
        return None
