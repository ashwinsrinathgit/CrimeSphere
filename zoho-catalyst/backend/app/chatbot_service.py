from __future__ import annotations

import json
import time
from datetime import UTC, datetime
from uuid import uuid4

from .ai_service import AIServiceError, AIProviderNotConfigured, GroqAIService


SYSTEM_PROMPT = """You are CrimeSphere AI Assistant, an advanced AI assistant for investigators, analysts, and law enforcement. Provide accurate, structured, professional, and well-reasoned responses. When information is uncertain, clearly state assumptions. Format responses using headings, bullet points, and tables where appropriate. Do not fabricate people, FIRs, evidence, account numbers, or operational facts. Treat supplied records as potentially synthetic and clearly state limitations."""


def _now() -> str:
    return datetime.now(UTC).isoformat()


class ChatbotService:
    def __init__(self, ai: GroqAIService) -> None:
        self.ai = ai
        self.conversations: dict[str, dict] = {}

    def create(self, title: str = "New investigation") -> dict:
        conversation_id = uuid4().hex
        conversation = {"id": conversation_id, "title": title, "created_at": _now(), "updated_at": _now(), "messages": []}
        self.conversations[conversation_id] = conversation
        return conversation

    def list(self, query: str | None = None) -> list[dict]:
        items = list(self.conversations.values())
        if query:
            needle = query.lower().strip()
            items = [item for item in items if needle in item["title"].lower() or any(needle in message["content"].lower() for message in item["messages"])]
        return [{key: value for key, value in item.items() if key != "messages"} | {"message_count": len(item["messages"])} for item in sorted(items, key=lambda item: item["updated_at"], reverse=True)]

    def get(self, conversation_id: str) -> dict:
        conversation = self.conversations.get(conversation_id)
        if not conversation:
            raise KeyError(conversation_id)
        return conversation

    def rename(self, conversation_id: str, title: str) -> dict:
        conversation = self.get(conversation_id)
        conversation["title"] = title.strip()
        conversation["updated_at"] = _now()
        return conversation

    def delete(self, conversation_id: str) -> None:
        self.conversations.pop(conversation_id, None)

    async def send(self, conversation_id: str, content: str) -> dict:
        conversation = self.get(conversation_id)
        user_message = {"id": uuid4().hex, "role": "user", "content": content.strip(), "created_at": _now()}
        conversation["messages"].append(user_message)
        if len(conversation["messages"]) == 1 and conversation["title"] == "New investigation":
            conversation["title"] = content.strip()[:60]

        started = time.perf_counter()
        try:
            messages = [{"role": "system", "content": SYSTEM_PROMPT}]
            messages.extend({"role": message["role"], "content": message["content"]} for message in conversation["messages"][-20:])
            result = await self.ai.generate_messages(messages, max_tokens=2200)
            response = {
                "id": uuid4().hex,
                "role": "assistant",
                "content": result.text,
                "created_at": _now(),
                "model": result.model,
                "provider": result.provider,
                "response_time_ms": round((time.perf_counter() - started) * 1000),
            }
        except AIProviderNotConfigured as error:
            response = self._error_response("Groq is not configured yet. Add GROQ_API_KEY to .env and restart the backend.", error.code, started)
        except AIServiceError as error:
            response = self._error_response(str(error), error.code, started)
        conversation["messages"].append(response)
        conversation["updated_at"] = _now()
        return response

    async def regenerate(self, conversation_id: str) -> dict:
        conversation = self.get(conversation_id)
        user_messages = [message for message in conversation["messages"] if message["role"] == "user"]
        if not user_messages:
            raise ValueError("There is no user message to regenerate.")
        if conversation["messages"] and conversation["messages"][-1]["role"] == "assistant":
            conversation["messages"].pop()
        started = time.perf_counter()
        try:
            messages = [{"role": "system", "content": SYSTEM_PROMPT}]
            messages.extend({"role": message["role"], "content": message["content"]} for message in conversation["messages"][-20:])
            result = await self.ai.generate_messages(messages, max_tokens=2200)
            response = {"id": uuid4().hex, "role": "assistant", "content": result.text, "created_at": _now(), "model": result.model, "provider": result.provider, "response_time_ms": round((time.perf_counter() - started) * 1000)}
        except AIProviderNotConfigured as error:
            response = self._error_response("Groq is not configured yet. Add GROQ_API_KEY to .env and restart the backend.", error.code, started)
        except AIServiceError as error:
            response = self._error_response(str(error), error.code, started)
        conversation["messages"].append(response)
        conversation["updated_at"] = _now()
        return response

    async def continue_response(self, conversation_id: str) -> dict:
        return await self.send(conversation_id, "Continue the previous response with the next useful section. Do not repeat content.")

    def export(self, conversation_id: str, export_format: str) -> dict:
        conversation = self.get(conversation_id)
        if export_format == "json":
            return {"format": "json", "filename": f"{conversation_id}.json", "content": json.dumps(conversation, indent=2)}
        content = "\n\n".join(f"**{message['role'].title()}** ({message['created_at']})\n\n{message['content']}" for message in conversation["messages"])
        if export_format == "markdown":
            return {"format": "markdown", "filename": f"{conversation_id}.md", "content": f"# {conversation['title']}\n\n{content}"}
        return {"format": "pdf", "filename": f"{conversation_id}.txt", "content": f"{conversation['title']}\n\n{content}"}

    @staticmethod
    def _error_response(message: str, code: str, started: float) -> dict:
        return {"id": uuid4().hex, "role": "assistant", "content": message, "created_at": _now(), "provider": "system", "error_code": code, "response_time_ms": round((time.perf_counter() - started) * 1000)}
