from __future__ import annotations

from fastapi import APIRouter, Depends

from ..deps import get_current_user, get_store
from ..store import CrimeSphereStore


router = APIRouter(prefix="/sociology", tags=["Sociological Insights"])


@router.get("/overview")
def get_sociology_overview(
    _: dict = Depends(get_current_user),
    store: CrimeSphereStore = Depends(get_store),
) -> dict:
    return store.sociological_overview()


@router.get("/age")
def get_age(
    _: dict = Depends(get_current_user),
    store: CrimeSphereStore = Depends(get_store),
) -> dict:
    data = store.sociological_overview()
    return {"summary": data["summary"], "items": data["age"]}


@router.get("/gender")
def get_gender(
    _: dict = Depends(get_current_user),
    store: CrimeSphereStore = Depends(get_store),
) -> dict:
    return {"items": store.sociological_overview()["gender"]}


@router.get("/education")
def get_education(
    _: dict = Depends(get_current_user),
    store: CrimeSphereStore = Depends(get_store),
) -> dict:
    return {"items": store.sociological_overview()["education"]}


@router.get("/income")
def get_income(
    _: dict = Depends(get_current_user),
    store: CrimeSphereStore = Depends(get_store),
) -> dict:
    return {"items": store.sociological_overview()["income"]}


@router.get("/migration")
def get_migration(
    _: dict = Depends(get_current_user),
    store: CrimeSphereStore = Depends(get_store),
) -> dict:
    data = store.sociological_overview()
    return {
        "items": data["migration"],
        "urbanization": data["urbanization"],
    }
