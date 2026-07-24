from __future__ import annotations

import json

from fastapi import APIRouter, Depends

from ..ai_service import AIServiceError, GroqAIService
from ..deps import get_ai_service, get_current_user, get_store
from ..public_store import PublicDatasetStore
from ..schemas import AIAnalyzeRequest


router = APIRouter(prefix="/ai", tags=["AI"])


@router.get("/status")
def status(
    _: dict = Depends(get_current_user),
    ai: GroqAIService = Depends(get_ai_service),
) -> dict:
    return {"provider": ai.settings.ai_provider, "model": ai.settings.groq_model, "configured": ai.configured, "key_exposed": False}


@router.post("/analyze")
async def analyze(
    payload: AIAnalyzeRequest,
    _: dict = Depends(get_current_user),
    store: PublicDatasetStore = Depends(get_store),
    ai: GroqAIService = Depends(get_ai_service),
) -> dict:
    if not ai.configured:
        fallback = store.chat(payload.query, payload.language)
        return {**fallback, "task": payload.task, "ai_notice": "GROQ_API_KEY is not configured; returned a dataset-only response."}

    system_prompt = """You are CrimeSphere AI. Analyze the supplied privacy-safe backend context for the requested task. Use these headings exactly: Assessment, Reasoning, Supporting evidence, Confidence, Recommended actions, Next steps, Missing information, Alternative possibilities and Limitations. Never fabricate real people, incidents, identifiers or evidence."""
    try:
        result = await ai.generate(system_prompt, json.dumps({"task": payload.task, "query": payload.query, "context": store.ai_context(payload.query)}, ensure_ascii=False))
        return {"task": payload.task, "text": result.text, "confidence": 75, "provider": result.provider, "model": result.model, "source_notice": "AI output is decision support and must be independently verified."}
    except AIServiceError:
        fallback = store.chat(payload.query, payload.language)
        return {**fallback, "task": payload.task, "ai_notice": "Groq was unavailable after retries; returned a dataset-only response."}
