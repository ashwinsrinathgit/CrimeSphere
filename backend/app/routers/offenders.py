from __future__ import annotations

from fastapi import APIRouter, Depends, Query

from ..deps import get_current_user, get_store
from ..store import CrimeSphereStore


router = APIRouter(prefix="/offenders", tags=["Offenders"])


@router.get("")
def get_offenders(
    _: dict = Depends(get_current_user),
    store: CrimeSphereStore = Depends(get_store),
) -> list[dict]:
    return store.offenders_list()


@router.get("/risk")
def get_offender_risk(
    _: dict = Depends(get_current_user),
    store: CrimeSphereStore = Depends(get_store),
) -> dict:
    return store.offender_risk()


@router.get("/history")
def get_offender_history(
    offender_id: str = Query(...),
    _: dict = Depends(get_current_user),
    store: CrimeSphereStore = Depends(get_store),
) -> dict:
    return store.offender_history(offender_id)


@router.get("/{offender_id}")
def get_offender(
    offender_id: str,
    _: dict = Depends(get_current_user),
    store: CrimeSphereStore = Depends(get_store),
) -> dict:
    return store.offender_detail(offender_id)
