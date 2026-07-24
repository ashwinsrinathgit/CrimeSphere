from __future__ import annotations

from fastapi import APIRouter, Depends

from ..deps import get_current_user, get_store
from ..store import CrimeSphereStore


router = APIRouter(prefix="/financial", tags=["Financial Crime"])


@router.get("/overview")
def get_financial_overview(
    _: dict = Depends(get_current_user),
    store: CrimeSphereStore = Depends(get_store),
) -> dict:
    return store.financial_overview()


@router.get("/accounts")
def get_financial_accounts(
    _: dict = Depends(get_current_user),
    store: CrimeSphereStore = Depends(get_store),
) -> dict:
    return store.financial_accounts()


@router.get("/transactions")
def get_financial_transactions(
    _: dict = Depends(get_current_user),
    store: CrimeSphereStore = Depends(get_store),
) -> dict:
    return store.financial_transactions()


@router.get("/network")
def get_financial_network(
    _: dict = Depends(get_current_user),
    store: CrimeSphereStore = Depends(get_store),
) -> dict:
    return store.financial_network()


@router.get("/alerts")
def get_financial_alerts(
    _: dict = Depends(get_current_user),
    store: CrimeSphereStore = Depends(get_store),
) -> dict:
    return store.financial_alerts()
