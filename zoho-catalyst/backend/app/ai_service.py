from __future__ import annotations

import asyncio
import logging
from dataclasses import dataclass
from typing import Any

import httpx

from .config import Settings


logger = logging.getLogger("crimesphere.ai")


class AIServiceError(RuntimeError):
    def __init__(self, message: str, code: str = "ai_error") -> None:
        super().__init__(message)
        self.code = code


class AIProviderNotConfigured(AIServiceError):
    def __init__(self, message: str = "GROQ_API_KEY is not configured") -> None:
        super().__init__(message, "not_configured")


@dataclass(frozen=True)
class AIResult:
    text: str
    model: str
    provider: str


class GroqAIService:
    def __init__(self, settings: Settings) -> None:
        self.settings = settings

    @property
    def configured(self) -> bool:
        return self.settings.ai_provider == "groq" and bool(self.settings.groq_api_key)

    async def generate(self, system_prompt: str, user_prompt: str) -> AIResult:
        return await self.generate_messages(
            [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt},
            ]
        )

    async def generate_messages(self, messages: list[dict[str, str]], max_tokens: int = 1600) -> AIResult:
        if not self.configured:
            raise AIProviderNotConfigured("GROQ_API_KEY is not configured")

        payload: dict[str, Any] = {
            "model": self.settings.groq_model,
            "messages": messages,
            "temperature": 0.2,
            "max_tokens": max_tokens,
        }
        headers = {"Authorization": f"Bearer {self.settings.groq_api_key}", "Content-Type": "application/json"}
        attempts = self.settings.groq_max_retries + 1
        last_error: Exception | None = None

        for attempt in range(attempts):
            try:
                async with httpx.AsyncClient(timeout=self.settings.groq_timeout_seconds) as client:
                    response = await client.post(f"{self.settings.groq_base_url}/chat/completions", headers=headers, json=payload)
                response.raise_for_status()
                body = response.json()
                text = body.get("choices", [{}])[0].get("message", {}).get("content", "")
                if not isinstance(text, str) or not text.strip():
                    raise AIServiceError("Groq returned an empty response")
                logger.info("Groq response completed model=%s attempt=%s", self.settings.groq_model, attempt + 1)
                return AIResult(text=text.strip(), model=self.settings.groq_model, provider="groq")
            except httpx.HTTPStatusError as exc:
                status_code = exc.response.status_code
                if status_code in {401, 403}:
                    raise AIServiceError("The Groq API key was rejected. Check GROQ_API_KEY.", "invalid_api_key") from exc
                if status_code == 400:
                    raise AIServiceError("Groq rejected the chatbot request.", "invalid_request") from exc
                last_error = exc
                logger.warning("Groq request failed attempt=%s/%s status=%s", attempt + 1, attempts, status_code)
                if attempt < attempts - 1:
                    await asyncio.sleep(0.75 * (2**attempt))
            except (httpx.TimeoutException,) as exc:
                last_error = exc
                logger.warning("Groq request timed out attempt=%s/%s", attempt + 1, attempts)
                if attempt < attempts - 1:
                    await asyncio.sleep(0.75 * (2**attempt))
            except (httpx.HTTPError, ValueError, KeyError, IndexError, AIServiceError) as exc:
                last_error = exc
                logger.warning("Groq request failed attempt=%s/%s error=%s", attempt + 1, attempts, type(exc).__name__)
                if attempt < attempts - 1:
                    await asyncio.sleep(0.75 * (2**attempt))

        code = "rate_limited" if isinstance(last_error, httpx.HTTPStatusError) and last_error.response.status_code == 429 else "provider_unavailable"
        raise AIServiceError("Groq is temporarily unavailable. Please retry in a moment.", code) from last_error
