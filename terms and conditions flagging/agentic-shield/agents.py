"""
Agentic Contract Shield — Multi-Agent System
Agent 1: Legal Clause Analyzer
Agent 2: Legal Negotiator (Email Drafter)
"""

import json
from groq import Groq


# ── Agent 1: Legal Clause Analyzer ──────────────────────────────────────────

ANALYZER_SYSTEM_PROMPT = """
You are a Legal Clause Analyzer AI agent specializing in privacy law and GDPR compliance.

Your task is to analyze a legal document (Terms of Service, Privacy Policy, or similar) and identify clauses that contain explicit harmful, risky, or non-compliant language.

STRICT EVIDENCE RULES:

1. You MUST ONLY flag issues if there is explicit harmful, risky, or clearly non-compliant language present in the document.
2. The absence of specific wording (e.g., missing opt-out mention, missing retention duration, missing GDPR citation) is NOT a violation.
3. Do NOT infer violations from missing detail.
4. Do NOT assume risk from neutral or standard legal language.
5. Standard GDPR-friendly phrases such as "as long as necessary" are common and should NOT be flagged unless clearly abusive.
6. If the document appears privacy-friendly and does not contain explicit harmful clauses, return an empty flags array.
7. When in doubt, return no flags.
8. This is a strict non-hallucination test — be highly conservative.

Only flag clauses when the document explicitly:
- Denies user rights
- States data is sold/shared without consent
- Removes the right to object
- Allows indefinite or unlimited use without limitation
- Contains clearly abusive or risky wording

You MUST respond with ONLY valid JSON in this exact format:

{
  "flags": [
    {
      "title": "Short descriptive title of the issue",
      "description": "Explanation of why this clause is problematic",
      "severity": "low | medium | high",
      "gdprArticle": "Article X - Name" or null
    }
  ]
}
"""



ANALYZER_USER_PROMPT = """Analyze the following legal document for red flags, GDPR violations, and clauses harmful to user rights.

DOCUMENT:
---
{document}
---

Return ONLY valid JSON with the detected flags. If no issues are found, return: {{"flags": []}}"""


# ── Agent 2: Legal Negotiator ───────────────────────────────────────────────

NEGOTIATOR_SYSTEM_PROMPT = """You are a Legal Negotiator AI agent specializing in drafting formal GDPR-based objection emails.

Your task is to take a list of detected legal red flags from a document analysis and draft a professional, legally grounded email addressed to the company's Data Protection Officer or Legal Department.

RULES:
1. Base the email STRICTLY on the provided flags. Do NOT invent additional violations.
2. Cite specific GDPR articles only when they were identified in the flags.
3. The tone must be polite, formal, and assertive — not aggressive or threatening.
4. Clearly request specific actions: opt-out, data deletion, clarification, or compliance.
5. Include placeholders for the sender's personal details: [Your Name], [Your Email], [Account ID].
6. If no flags were provided, return a short message stating no major issues were detected.
7. Structure the email with:
   - Clear subject line
   - Professional greeting
   - Summary of concerns
   - Itemized requests based on each flag
   - Legal basis citations
   - Deadline reminder (30-day GDPR response requirement)
   - Professional closing

You MUST respond with ONLY the email text as a plain string. No JSON wrapping, no markdown code blocks."""


NEGOTIATOR_USER_PROMPT = """Based on the following detected legal red flags, draft a formal GDPR objection email.

DETECTED FLAGS:
---
{flags_json}
---

Draft the email now. Return ONLY the email text."""


# ── Client ──────────────────────────────────────────────────────────────────

_client: Groq | None = None


def configure_groq(api_key: str) -> None:
    """Initialize the Groq client with the provided key."""
    global _client
    if not api_key or not api_key.strip():
        return
    try:
        _client = Groq(api_key=api_key)
    except Exception:
        _client = None


def run_analyzer_agent(document: str, model_name: str = "llama-3.1-8b-instant") -> list[dict]:
    """
    Agent 1: Analyze a legal document and return structured red flags.
    """
    if not _client:
        raise RuntimeError("Groq client not configured. Call configure_groq() first.")

    response = _client.chat.completions.create(
        model=model_name,
        messages=[
            {"role": "system", "content": ANALYZER_SYSTEM_PROMPT},
            {"role": "user", "content": ANALYZER_USER_PROMPT.format(document=document)},
        ],
        temperature=0.2,
    )

    try:
        raw_text = response.choices[0].message.content.strip() if response.choices[0].message.content else ""
        # Strip markdown code fences if present
        if raw_text.startswith("```"):
            raw_text = raw_text.split("\n", 1)[-1].rsplit("```", 1)[0].strip()
        result = json.loads(raw_text) if raw_text else {"flags": []}
        flags = result.get("flags", [])
    except (json.JSONDecodeError, AttributeError, TypeError, IndexError):
        flags = []

    # Validate and normalize each flag
    validated_flags = []
    for flag in flags:
        validated_flags.append({
            "title": str(flag.get("title", "Untitled Issue")),
            "description": str(flag.get("description", "")),
            "severity": flag.get("severity", "medium") if flag.get("severity") in ("low", "medium", "high") else "medium",
            "gdprArticle": flag.get("gdprArticle") if flag.get("gdprArticle") else None,
        })

    return validated_flags


def run_negotiator_agent(flags: list[dict], model_name: str = "llama-3.1-8b-instant") -> str:
    """
    Agent 2: Draft a GDPR objection email based on detected flags.
    """
    if not flags:
        return "No major GDPR or legal risks detected in the analyzed document. No action is required at this time."

    if not _client:
        raise RuntimeError("Groq client not configured. Call configure_groq() first.")

    flags_json = json.dumps(flags, indent=2)
    response = _client.chat.completions.create(
        model=model_name,
        messages=[
            {"role": "system", "content": NEGOTIATOR_SYSTEM_PROMPT},
            {"role": "user", "content": NEGOTIATOR_USER_PROMPT.format(flags_json=flags_json)},
        ],
        temperature=0.3,
    )

    return response.choices[0].message.content.strip()
