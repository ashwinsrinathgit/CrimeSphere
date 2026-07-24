from __future__ import annotations

from fastapi import APIRouter, Depends

from ..deps import get_current_user, get_store
from ..store import CrimeSphereStore


router = APIRouter(prefix="/xai", tags=["Explainable AI"])


@router.get("/overview")
def get_xai_overview(
    _: dict = Depends(get_current_user),
    store: CrimeSphereStore = Depends(get_store),
) -> dict:
    return store.xai_overview()


@router.get("/reasoning")
def get_reasoning(
    _: dict = Depends(get_current_user),
    store: CrimeSphereStore = Depends(get_store),
) -> dict:
    data = store.xai_overview()
    return {"features": data["features"], "cards": data["cards"]}


@router.get("/evidence")
def get_evidence(
    _: dict = Depends(get_current_user),
    store: CrimeSphereStore = Depends(get_store),
) -> dict:
    return {"items": store.xai_overview()["evidence_trail"]}


@router.get("/confidence")
def get_confidence(
    _: dict = Depends(get_current_user),
    store: CrimeSphereStore = Depends(get_store),
) -> dict:
    return {"match": 92, "status": "auditable", "transparency": store.xai_overview()["transparency"]}
