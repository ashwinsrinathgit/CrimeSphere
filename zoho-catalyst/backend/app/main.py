from __future__ import annotations

from contextlib import asynccontextmanager

import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .config import settings
from .routers import admin, ai, analytics, auth, cases, chat, chatbot, dashboard, data, financial, forecast, network, offenders, sociology, xai
from .public_store import PublicDatasetStore
from .ai_service import GroqAIService


@asynccontextmanager
async def lifespan(app: FastAPI):
    app.state.store = PublicDatasetStore()
    app.state.ai = GroqAIService(settings)
    app.state.chatbot = chatbot.ChatbotService(app.state.ai)
    yield


app = FastAPI(
    title=settings.app_name,
    version="1.0.0",
    description="CrimeSphere AI backend for statewide crime intelligence, investigation analytics, and AI-assisted case exploration.",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(dashboard.router)
app.include_router(chat.router)
app.include_router(ai.router)
app.include_router(chatbot.router)
app.include_router(network.router)
app.include_router(analytics.router)
app.include_router(sociology.router)
app.include_router(offenders.router)
app.include_router(cases.router)
app.include_router(financial.router)
app.include_router(forecast.router)
app.include_router(xai.router)
app.include_router(admin.router)
app.include_router(data.router)


@app.get("/")
def root() -> dict:
    return {
        "name": settings.app_name,
        "status": "operational",
        "docs": "/docs",
        "openapi": "/openapi.json",
    }


@app.get("/health")
def health() -> dict:
    return {"status": "ok", "environment": settings.env}


@app.get("/seed/summary")
def seed_summary() -> dict:
    return app.state.store.summary()


@app.get("/seed/neo4j")
def neo4j_seed() -> dict:
    return {"cypher": app.state.store.graph_seed_script()}


if __name__ == "__main__":
    uvicorn.run(
        "app.main:app",
        host=settings.host,
        port=settings.port,
        reload=settings.env == "development",
    )
