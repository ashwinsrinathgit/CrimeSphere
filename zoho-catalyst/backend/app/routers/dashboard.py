from __future__ import annotations

from fastapi import APIRouter, Depends

from ..deps import get_current_user, get_store
from ..store import CrimeSphereStore


router = APIRouter(tags=["Dashboard"])


@router.get("/dashboard")
def get_dashboard(
    _: dict = Depends(get_current_user),
    store: CrimeSphereStore = Depends(get_store),
) -> dict:
    return store.dashboard_overview()
