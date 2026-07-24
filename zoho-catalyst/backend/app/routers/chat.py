from __future__ import annotations

import json

from fastapi import APIRouter, Depends

from ..ai_service import AIServiceError, GroqAIService
from ..deps import get_ai_service, get_current_user, get_store
from ..schemas import ChatRequest, ChatVoiceRequest
from ..store import CrimeSphereStore
from ..public_store import PublicDatasetStore


router = APIRouter(prefix="/chat", tags=["Chat"])


def _system_prompt(language: str) -> str:
    return f"""You are CrimeSphere AI, an investigator decision-support assistant. Respond in {language}. Use only the supplied backend context and clearly distinguish dataset facts from inference. Never identify a person from aggregate or synthetic data. Structure every answer with these headings: Assessment, Evidence, Confidence, Recommended actions, Next steps, Missing information, Alternatives and Limitations. Do not invent FIR numbers, victims, suspects, account numbers, phone numbers, or law-enforcement actions."""


async def _answer(
    message: str,
    language: str,
    store: PublicDatasetStore,
    ai: GroqAIService,
) -> dict:
    if not ai.configured:
        return store.chat(message, language)
    context = store.ai_context(message)
    try:
        result = await ai.generate(_system_prompt(language), json.dumps({"query": message, "context": context}, ensure_ascii=False))
        search_results = context["search"]["results"]
        response = {
            "role": "ai",
            "text": result.text,
            "meta": {
                "confidence": 75,
                "firs": [item["id"] for item in search_results if item["type"] == "FIR"][:8],
                "suspects": [item["id"] for item in search_results if item["type"] == "Offender cohort"][:8],
                "evidence": [],
                "leads": ["Validate the cited records against the source system before taking action."],
                "results": search_results,
            },
            "sources": [{"dataset": "crimesphere-dataset", "synthetic_demo_data": True}],
            "ai_provider": result.provider,
            "ai_model": result.model,
        }
        store.record_chat(message, response)
        return response
    except AIServiceError:
        response = store.chat(message, language)
        response["ai_notice"] = "Groq was unavailable after retries; returned a dataset-only response."
        return response


@router.post("")
async def post_chat(
    payload: ChatRequest,
    _: dict = Depends(get_current_user),
    store: PublicDatasetStore = Depends(get_store),
    ai: GroqAIService = Depends(get_ai_service),
) -> dict:
    return await _answer(payload.message, payload.language, store, ai)


@router.post("/voice")
async def post_chat_voice(
    payload: ChatVoiceRequest,
    _: dict = Depends(get_current_user),
    store: PublicDatasetStore = Depends(get_store),
    ai: GroqAIService = Depends(get_ai_service),
) -> dict:
    return await _answer(payload.transcript, payload.language, store, ai)


@router.get("/history")
def get_chat_history(
    _: dict = Depends(get_current_user),
    store: CrimeSphereStore = Depends(get_store),
) -> dict:
    return {"items": store.chat_history_items()}


@router.post("/export")
def export_chat(
    _: dict = Depends(get_current_user),
    store: CrimeSphereStore = Depends(get_store),
) -> dict:
    return store.export_chat()


@router.get("/export")
def export_chat_get(
    _: dict = Depends(get_current_user),
    store: CrimeSphereStore = Depends(get_store),
) -> dict:
    return store.export_chat()
