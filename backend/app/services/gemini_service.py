"""
Gemini AI service – generates locality recommendations based on
user profile and scoring data.
"""

import logging
import httpx
from app.config import get_settings

logger = logging.getLogger(__name__)
settings = get_settings()

GEMINI_URL = (
    "https://generativelanguage.googleapis.com/v1beta/models/"
    "gemini-2.0-flash:generateContent"
)


def _build_prompt(
    locality_name: str,
    final_score: float,
    category_scores: dict,
    infrastructure: dict,
    profile: dict | None,
) -> str:
    """Build a deterministic prompt so Gemini returns a consistent short paragraph."""

    profile_section = "No profile data available."
    if profile:
        profile_section = (
            f"Marital status: {profile.get('marital_status', 'N/A')}, "
            f"Employment: {profile.get('employment_status', 'N/A')}, "
            f"Income range: {profile.get('income_range', 'N/A')}, "
            f"Has vehicle: {'Yes' if profile.get('has_vehicle') else 'No'}, "
            f"Has elderly dependents: {'Yes' if profile.get('has_elderly') else 'No'}, "
            f"Has children: {'Yes' if profile.get('has_children') else 'No'}, "
            f"Living with parents: {'Yes' if profile.get('has_parents') else 'No'}"
        )

    infra_section = ", ".join(
        f"{k.replace('_', ' ').title()}: {v}" for k, v in infrastructure.items()
    )

    scores_section = ", ".join(
        f"{k.title()}: {v}/100" for k, v in category_scores.items()
    )

    return f"""You are a concise locality advisor for people looking to move in Hyderabad, India.
Given the data below, write EXACTLY 3-4 sentences advising whether this person should pick this locality.
Be specific about strengths and weaknesses. Do NOT use bullet points, markdown, or headings.
Keep the tone friendly and direct.

Locality: {locality_name}
Overall Score: {final_score}/100

Category Scores: {scores_section}
Infrastructure nearby: {infra_section}

Person Profile: {profile_section}

Write your recommendation now:"""


async def get_gemini_recommendation(
    locality_name: str,
    final_score: float,
    category_scores: dict,
    infrastructure: dict,
    profile: dict | None,
) -> str:
    """Call Gemini API and return a short recommendation paragraph."""

    prompt = _build_prompt(
        locality_name, final_score, category_scores, infrastructure, profile
    )

    payload = {
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {
            "temperature": 0.4,
            "maxOutputTokens": 200,
            "topP": 0.8,
        },
    }

    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            resp = await client.post(
                f"{GEMINI_URL}?key={settings.GEMINI_API_KEY}",
                json=payload,
            )
            resp.raise_for_status()
            data = resp.json()

        # Extract text from Gemini response
        text = (
            data.get("candidates", [{}])[0]
            .get("content", {})
            .get("parts", [{}])[0]
            .get("text", "")
        )
        return text.strip() if text else "Unable to generate recommendation at this time."

    except Exception as e:
        logger.error(f"Gemini API error: {e}")
        return "AI recommendation is temporarily unavailable. Please try again later."
