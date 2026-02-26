import re
from urllib.parse import urlparse, parse_qs
from typing import Tuple, List


# ── Layer 1: Payload Sanitization ──────────────────────────────────────────

MALICIOUS_PATTERNS = [
    r"javascript\s*:",
    r"<\s*script",
    r"data\s*:\s*text/html",
    r"onerror\s*=",
    r"base64\s*,",
    r"onload\s*=",
    r"eval\s*\(",
    r"document\.cookie",
    r"window\.location",
]


def check_payload_sanitization(qr_content: str) -> Tuple[str, str]:
    """
    Layer 1: Check for injection / XSS patterns.
    Returns (risk_level, explanation).
    """
    content_lower = qr_content.lower()
    for pattern in MALICIOUS_PATTERNS:
        if re.search(pattern, content_lower):
            return (
                "HIGH",
                f"Malicious payload detected: content matches dangerous pattern '{pattern}'. "
                "This QR code may attempt code injection or cross-site scripting.",
            )
    return ("LOW", "")


# ── Layer 2: URL & Domain Validation ───────────────────────────────────────

SUSPICIOUS_TLDS = {".xyz", ".top", ".click", ".buzz", ".gq", ".ml", ".tk", ".cf", ".ga", ".work", ".loan"}

TYPOSQUAT_TARGETS = {
    "google": ["g00gle", "gogle", "googl3", "go0gle"],
    "amazon": ["amaz0n", "amazom", "arnazon", "amaz0n"],
    "paypal": ["paypa1", "paypai", "paypaI", "paypol"],
    "apple": ["app1e", "appl3", "appie"],
    "microsoft": ["micros0ft", "mircosoft", "microsft"],
    "facebook": ["faceb00k", "facebok", "faceboook"],
    "netflix": ["netf1ix", "netfIix", "netfl1x"],
    "instagram": ["1nstagram", "instagran", "lnstagram"],
}


def check_url_safety(qr_content: str) -> Tuple[str, str]:
    """
    Layer 2: Validate URL structure, protocol, domain, and TLD.
    Returns (risk_level, explanation).
    """
    content_stripped = qr_content.strip()

    # Only check if it looks like a URL
    if not re.match(r"https?://", content_stripped, re.IGNORECASE):
        return ("LOW", "")

    # Flag HTTP (non-HTTPS)
    if content_stripped.lower().startswith("http://"):
        risk = "MEDIUM"
        explanation = "URL uses insecure HTTP protocol instead of HTTPS. Data may be intercepted."
    else:
        risk = "LOW"
        explanation = ""

    try:
        parsed = urlparse(content_stripped)
        domain = parsed.hostname or ""
    except Exception:
        return ("HIGH", "Malformed URL detected. Cannot parse domain safely.")

    # Flag IP-based domains
    ip_pattern = re.compile(r"^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$")
    if ip_pattern.match(domain):
        return ("HIGH", f"URL points to raw IP address ({domain}). Legitimate services use domain names.")

    # Flag suspicious TLDs
    for tld in SUSPICIOUS_TLDS:
        if domain.endswith(tld):
            risk = max(risk, "HIGH", key=lambda x: ["LOW", "MEDIUM", "HIGH"].index(x))
            explanation = (
                f"Domain '{domain}' uses suspicious TLD '{tld}' commonly associated with phishing."
            )
            break

    # Typosquatting detection
    domain_lower = domain.lower()
    for legitimate, typos in TYPOSQUAT_TARGETS.items():
        for typo in typos:
            if typo in domain_lower and legitimate not in domain_lower:
                return (
                    "HIGH",
                    f"Possible typosquatting detected: '{domain}' resembles '{legitimate}' "
                    "but uses character substitution. This is a common phishing technique.",
                )

    return (risk, explanation)


# ── Layer 3: UPI Consistency Check ─────────────────────────────────────────

def check_upi_consistency(qr_content: str) -> Tuple[str, str]:
    """
    Layer 3: For UPI payment QR codes, verify merchant name consistency.
    Returns (risk_level, explanation).
    """
    content_stripped = qr_content.strip().lower()

    if not content_stripped.startswith("upi://pay"):
        return ("LOW", "")

    try:
        parsed = urlparse(qr_content.strip())
        params = parse_qs(parsed.query)
    except Exception:
        return ("MEDIUM", "Malformed UPI payment link. Cannot parse parameters safely.")

    pa = params.get("pa", [None])[0]  # UPI ID
    pn = params.get("pn", [None])[0]  # Merchant name
    am = params.get("am", [None])[0]  # Amount

    if not pa:
        return ("MEDIUM", "UPI payment link is missing payee address (pa). Cannot verify recipient.")

    if pn and pa:
        # Extract the name part from UPI ID (before @)
        upi_name_part = pa.split("@")[0].lower().replace(".", "").replace("-", "").replace("_", "")
        merchant_clean = pn.lower().replace(" ", "").replace(".", "").replace("-", "").replace("_", "")

        # Check if merchant name has any resemblance to UPI ID
        if len(merchant_clean) > 2 and merchant_clean not in upi_name_part and upi_name_part not in merchant_clean:
            explanation = (
                f"UPI merchant name mismatch: payee '{pn}' does not match UPI ID '{pa}'. "
                "The recipient identity cannot be verified. Proceed with caution."
            )
            return ("MEDIUM", explanation)

    if am:
        try:
            amount = float(am)
            if amount > 10000:
                return (
                    "MEDIUM",
                    f"UPI payment requests a high amount of ₹{amount:.2f}. "
                    "Verify the recipient before proceeding.",
                )
        except ValueError:
            pass

    return ("LOW", "UPI payment link structure appears valid.")


# ── Combine All Layers ─────────────────────────────────────────────────────

RISK_ORDER = {"LOW": 0, "MEDIUM": 1, "HIGH": 2}
ACTION_MAP = {"LOW": "ALLOW", "MEDIUM": "WARN", "HIGH": "BLOCK"}


def run_rule_based_analysis(qr_content: str) -> dict:
    """
    Run all three rule-based layers and return the combined result.
    """
    layers: List[Tuple[str, str]] = [
        check_payload_sanitization(qr_content),
        check_url_safety(qr_content),
        check_upi_consistency(qr_content),
    ]

    highest_risk = "LOW"
    explanations = []

    for risk, explanation in layers:
        if RISK_ORDER.get(risk, 0) > RISK_ORDER.get(highest_risk, 0):
            highest_risk = risk
        if explanation:
            explanations.append(explanation)

    if not explanations:
        explanations.append("No suspicious patterns detected. QR content appears safe.")

    return {
        "risk_level": highest_risk,
        "explanation": " | ".join(explanations),
        "recommended_action": ACTION_MAP[highest_risk],
        "qr_safe": highest_risk == "LOW",
    }
