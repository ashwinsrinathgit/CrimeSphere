from __future__ import annotations

import os
from dataclasses import dataclass
from pathlib import Path


def _load_local_env() -> None:
    candidates = [Path(__file__).resolve().parents[2] / ".env", Path(__file__).resolve().parents[1] / ".env"]
    for path in candidates:
        if not path.exists():
            continue
        for raw_line in path.read_text(encoding="utf-8").splitlines():
            line = raw_line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            key, value = line.split("=", 1)
            os.environ.setdefault(key.strip(), value.strip().strip('"').strip("'"))


_load_local_env()


@dataclass(frozen=True)
class Settings:
    app_name: str = os.getenv("CRIMESPHERE_APP_NAME", "CrimeSphere AI Backend")
    env: str = os.getenv("CRIMESPHERE_ENV", "development")
    host: str = os.getenv("CRIMESPHERE_HOST", "0.0.0.0")
    port: int = int(os.getenv("CRIMESPHERE_PORT", "8000"))
    database_url: str = os.getenv(
        "CRIMESPHERE_DATABASE_URL",
        "sqlite:///./crimesphere.db",
    )
    neo4j_uri: str = os.getenv("CRIMESPHERE_NEO4J_URI", "bolt://localhost:7687")
    neo4j_user: str = os.getenv("CRIMESPHERE_NEO4J_USER", "neo4j")
    neo4j_password: str = os.getenv("CRIMESPHERE_NEO4J_PASSWORD", "crimesphere-neo4j")
    chroma_path: str = os.getenv("CRIMESPHERE_CHROMA_PATH", "./.chroma")
    jwt_secret: str = os.getenv("CRIMESPHERE_JWT_SECRET", "change-me-in-production")
    jwt_algorithm: str = os.getenv("CRIMESPHERE_JWT_ALGORITHM", "HS256")
    access_token_minutes: int = int(os.getenv("CRIMESPHERE_ACCESS_TOKEN_MINUTES", "60"))
    refresh_token_minutes: int = int(os.getenv("CRIMESPHERE_REFRESH_TOKEN_MINUTES", "1440"))
    seed_enabled: bool = os.getenv("CRIMESPHERE_SEED_ENABLED", "true").lower() == "true"
    ai_provider: str = os.getenv("AI_PROVIDER", "groq").lower()
    groq_api_key: str = os.getenv("GROQ_API_KEY", "")
    groq_model: str = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")
    groq_base_url: str = os.getenv("GROQ_BASE_URL", "https://api.groq.com/openai/v1").rstrip("/")
    groq_timeout_seconds: float = float(os.getenv("GROQ_TIMEOUT_SECONDS", "45"))
    groq_max_retries: int = int(os.getenv("GROQ_MAX_RETRIES", "2"))


settings = Settings()
