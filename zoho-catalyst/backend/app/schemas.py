from __future__ import annotations

from datetime import datetime
from typing import Any, Literal

from pydantic import BaseModel, EmailStr, Field


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8)


class RegisterRequest(BaseModel):
    email: EmailStr
    display_name: str = Field(min_length=3, max_length=120)
    password: str = Field(min_length=12)
    role: str = Field(min_length=3, max_length=64)


class RefreshRequest(BaseModel):
    refresh_token: str


class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: Literal["bearer"] = "bearer"
    user: dict[str, Any]


class ChatRequest(BaseModel):
    message: str = Field(min_length=3)
    language: Literal["EN", "KN"] = "EN"
    user_id: str | None = None


class ChatVoiceRequest(BaseModel):
    transcript: str = Field(min_length=3)
    language: Literal["EN", "KN"] = "EN"
    user_id: str | None = None


class AIAnalyzeRequest(BaseModel):
    task: str = Field(min_length=3, max_length=120)
    query: str = Field(min_length=3, max_length=4000)
    language: Literal["EN", "KN"] = "EN"


class ChatbotMessageRequest(BaseModel):
    content: str = Field(min_length=1, max_length=12000)


class ChatbotRenameRequest(BaseModel):
    title: str = Field(min_length=1, max_length=160)


class ChatHistoryItem(BaseModel):
    role: Literal["user", "ai"]
    text: str
    created_at: datetime
    meta: dict[str, Any] | None = None
