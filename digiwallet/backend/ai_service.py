import os
import asyncio
from groq import Groq
from dotenv import load_dotenv

load_dotenv()

GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")
MODEL = "llama-3.3-70b-versatile"

# Only create client if key looks real (not empty, not placeholder)
_key_valid = GROQ_API_KEY and not GROQ_API_KEY.startswith("gsk_your")
groq_client = Groq(api_key=GROQ_API_KEY) if _key_valid else None


def _extract_json_block(text: str) -> str:
    """
    Strip markdown code fences (```json ... ```) if present.
    Handles: ```json\n{...}\n```, ```\n{...}\n```, and raw JSON.
    """
    text = text.strip()
    if text.startswith("```"):
        # Remove opening fence (```json or ```)
        first_newline = text.find("\n")
        if first_newline == -1:
            return text
        text = text[first_newline + 1:]
        # Remove closing fence
        last_fence = text.rfind("```")
        if last_fence != -1:
            text = text[:last_fence]
    return text.strip()


async def ask_groq(prompt: str, fallback: str = "AI analysis unavailable.") -> str:
    """
    Send a prompt to Groq and return the response text.
    Runs the synchronous Groq SDK call in a thread executor
    to avoid blocking the async event loop.
    Returns fallback string on any error.
    """
    if not groq_client:
        return fallback

    def _sync_call() -> str:
        chat_completion = groq_client.chat.completions.create(
            messages=[
                {
                    "role": "system",
                    "content": "You are the ApexBank AI financial advisor. Be concise and actionable."
                },
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            model=MODEL,
            temperature=0.7,
            max_tokens=300,
        )
        content = chat_completion.choices[0].message.content
        # Guard against None content
        if content is None:
            return fallback
        return content.strip()

    try:
        loop = asyncio.get_event_loop()
        result = await loop.run_in_executor(None, _sync_call)
        return result
    except Exception as e:
        print(f"[Groq Error] {e}")
        return fallback


async def ask_groq_json(prompt: str, fallback: str = "{}") -> str:
    """
    Like ask_groq but strips markdown fences from the response.
    Use when you expect JSON output from the model.
    """
    raw = await ask_groq(prompt, fallback=fallback)
    return _extract_json_block(raw)
