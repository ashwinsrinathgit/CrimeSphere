from __future__ import annotations

import base64
import hashlib
import hmac
import os
from datetime import UTC, datetime, timedelta
from typing import Any

import jwt

from .config import settings


def hash_password(password: str, salt: str | None = None) -> str:
    salt_value = salt or base64.urlsafe_b64encode(os.urandom(16)).decode("utf-8")
    digest = hashlib.pbkdf2_hmac(
        "sha256",
        password.encode("utf-8"),
        salt_value.encode("utf-8"),
        120_000,
    )
    encoded = base64.urlsafe_b64encode(digest).decode("utf-8")
    return f"{salt_value}${encoded}"


def verify_password(password: str, hashed: str) -> bool:
    salt_value, encoded = hashed.split("$", 1)
    comparison = hash_password(password, salt=salt_value)
    return hmac.compare_digest(comparison, hashed)


def _token_payload(subject: str, role: str, expires_delta: timedelta, token_type: str) -> dict[str, Any]:
    now = datetime.now(UTC)
    return {
        "sub": subject,
        "role": role,
        "type": token_type,
        "iat": int(now.timestamp()),
        "exp": int((now + expires_delta).timestamp()),
    }


def create_access_token(subject: str, role: str) -> str:
    payload = _token_payload(
        subject,
        role,
        timedelta(minutes=settings.access_token_minutes),
        "access",
    )
    return jwt.encode(payload, settings.jwt_secret, algorithm=settings.jwt_algorithm)


def create_refresh_token(subject: str, role: str) -> str:
    payload = _token_payload(
        subject,
        role,
        timedelta(minutes=settings.refresh_token_minutes),
        "refresh",
    )
    return jwt.encode(payload, settings.jwt_secret, algorithm=settings.jwt_algorithm)


def decode_token(token: str) -> dict[str, Any]:
    return jwt.decode(token, settings.jwt_secret, algorithms=[settings.jwt_algorithm])
