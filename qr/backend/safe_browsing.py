import os
import re
import httpx
from typing import Optional


SAFE_BROWSING_URL = "https://safebrowsing.googleapis.com/v4/threatMatches:find"


def _is_url(content: str) -> bool:
    """Check if content looks like an HTTP/HTTPS URL."""
    return bool(re.match(r"https?://", content.strip(), re.IGNORECASE))


async def check_safe_browsing(qr_content: str) -> Optional[dict]:
    """
    Layer 4: Google Safe Browsing API v4 lookup.
    Only runs for HTTP/HTTPS URLs.
    Returns result dict if threat found, None if safe or on error.
    """
    content = qr_content.strip()

    # Only check URLs — skip UPI, plain text, etc.
    if not _is_url(content):
        return None

    api_key = os.getenv("SAFE_BROWSING_API_KEY")
    if not api_key or api_key == "your_safe_browsing_api_key_here":
        print("[SAFE_BROWSING] API key not set. Skipping Safe Browsing check.")
        return None

    request_body = {
        "client": {
            "clientId": "apexbank-qr-shield",
            "clientVersion": "1.0.0",
        },
        "threatInfo": {
            "threatTypes": [
                "MALWARE",
                "SOCIAL_ENGINEERING",
                "UNWANTED_SOFTWARE",
                "POTENTIALLY_HARMFUL_APPLICATION",
            ],
            "platformTypes": ["ANY_PLATFORM"],
            "threatEntryTypes": ["URL"],
            "threatEntries": [{"url": content}],
        },
    }

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.post(
                SAFE_BROWSING_URL,
                params={"key": api_key},
                json=request_body,
            )
            response.raise_for_status()
            data = response.json()

        # If matches found → URL is flagged
        matches = data.get("matches")
        if matches and len(matches) > 0:
            threat_types = ", ".join(
                m.get("threatType", "UNKNOWN") for m in matches
            )
            return {
                "qr_safe": False,
                "risk_level": "HIGH",
                "explanation": (
                    f"⚠️ Flagged by Google Safe Browsing threat intelligence. "
                    f"Threat type(s): {threat_types}. "
                    f"This URL is listed in Google's database of unsafe web resources."
                ),
                "recommended_action": "BLOCK",
                "source": "SAFE_BROWSING",
            }

        # No matches → URL not in threat database
        return None

    except httpx.TimeoutException:
        print("[SAFE_BROWSING] Request timed out. Skipping.")
        return None
    except httpx.HTTPStatusError as e:
        print(f"[SAFE_BROWSING] HTTP error {e.response.status_code}: {e.response.text[:200]}")
        return None
    except Exception as e:
        print(f"[SAFE_BROWSING] Unexpected error: {e}")
        return None
