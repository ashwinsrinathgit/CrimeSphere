from __future__ import annotations

from fastapi import APIRouter, Depends

from ..deps import get_current_user, get_store
from ..store import CrimeSphereStore


router = APIRouter(prefix="/forecast", tags=["Forecasting"])


@router.get("/overview")
def get_forecast_overview(
    _: dict = Depends(get_current_user),
    store: CrimeSphereStore = Depends(get_store),
) -> dict:
    return store.forecasting_overview()


@router.get("/hotspots")
def get_forecast_hotspots(
    _: dict = Depends(get_current_user),
    store: CrimeSphereStore = Depends(get_store),
) -> dict:
    data = store.forecasting_overview()
    return {"items": data["hotspots"], "summary": data["summary"]}


@router.get("/crimes")
def get_forecast_crimes(
    _: dict = Depends(get_current_user),
    store: CrimeSphereStore = Depends(get_store),
) -> dict:
    data = store.forecasting_overview()
    return {"items": data["crimes"], "summary": data["summary"]}


@router.get("/organized-crime")
def get_organized_crime_forecast(
    _: dict = Depends(get_current_user),
    store: CrimeSphereStore = Depends(get_store),
) -> dict:
    return {"items": store.forecasting_overview()["organized_crime"]}


@router.get("/alerts")
def get_forecast_alerts(
    _: dict = Depends(get_current_user),
    store: CrimeSphereStore = Depends(get_store),
) -> dict:
    return {"items": store.forecasting_overview()["alerts"]}
