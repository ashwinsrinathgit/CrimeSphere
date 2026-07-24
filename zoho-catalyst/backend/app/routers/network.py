from __future__ import annotations

from fastapi import APIRouter, Depends, Query

from ..deps import get_current_user, get_store
from ..store import CrimeSphereStore


router = APIRouter(prefix="/network", tags=["Network"])


@router.get("/graph")
def get_network_graph(
    focus_id: str | None = Query(default=None),
    _: dict = Depends(get_current_user),
    store: CrimeSphereStore = Depends(get_store),
) -> dict:
    return store.network_graph(focus_id=focus_id)


@router.get("/entity/{entity_id}")
def get_network_entity(
    entity_id: str,
    _: dict = Depends(get_current_user),
    store: CrimeSphereStore = Depends(get_store),
) -> dict:
    return store.network_entity(entity_id)


@router.get("/relationships")
def get_network_relationships(
    _: dict = Depends(get_current_user),
    store: CrimeSphereStore = Depends(get_store),
) -> dict:
    return store.network_relationships()


@router.get("/community")
def get_network_community(
    _: dict = Depends(get_current_user),
    store: CrimeSphereStore = Depends(get_store),
) -> dict:
    return store.network_community()
