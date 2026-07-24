from __future__ import annotations

from fastapi import APIRouter, Depends, Query

from ..deps import get_current_user, get_store
from ..store import CrimeSphereStore


router = APIRouter(prefix="/cases", tags=["Investigator"])


@router.get("")
def get_cases(
    _: dict = Depends(get_current_user),
    store: CrimeSphereStore = Depends(get_store),
) -> list[dict]:
    return store.cases_list()


@router.get("/timeline")
def get_case_timeline(
    case_id: str | None = Query(default=None),
    _: dict = Depends(get_current_user),
    store: CrimeSphereStore = Depends(get_store),
) -> dict:
    return store.case_timeline(case_id)


@router.get("/similar")
def get_similar_cases(
    case_id: str | None = Query(default=None),
    _: dict = Depends(get_current_user),
    store: CrimeSphereStore = Depends(get_store),
) -> dict:
    return store.similar_cases(case_id)


@router.get("/leads")
def get_case_leads(
    case_id: str | None = Query(default=None),
    _: dict = Depends(get_current_user),
    store: CrimeSphereStore = Depends(get_store),
) -> dict:
    return store.case_leads(case_id)


@router.get("/workspace")
def get_case_workspace(
    case_id: str | None = Query(default=None),
    _: dict = Depends(get_current_user),
    store: CrimeSphereStore = Depends(get_store),
) -> dict:
    return store.case_detail(case_id)


@router.get("/{case_id}")
def get_case(
    case_id: str,
    _: dict = Depends(get_current_user),
    store: CrimeSphereStore = Depends(get_store),
) -> dict:
    return store.case_detail(case_id)
