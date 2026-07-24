from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, Query

from ..deps import get_current_user, get_store
from ..public_store import PublicDatasetStore


router = APIRouter(prefix="/data", tags=["Public Dataset"])


@router.get("/crime-twin/overview")
def crime_twin_overview(
    _: dict = Depends(get_current_user),
    store: PublicDatasetStore = Depends(get_store),
) -> dict:
    return store.crime_twin_overview()


@router.get("/summary")
def dataset_summary(
    _: dict = Depends(get_current_user),
    store: PublicDatasetStore = Depends(get_store),
) -> dict:
    return store.summary()


@router.get("/search")
def search_dataset(
    q: str = Query(min_length=1, max_length=400),
    _: dict = Depends(get_current_user),
    store: PublicDatasetStore = Depends(get_store),
) -> dict:
    return store.global_search(q)


@router.get("/{table}")
def dataset_table(
    table: str,
    district_id: str | None = Query(default=None),
    year: int | None = Query(default=None),
    status: str | None = Query(default=None),
    category_id: str | None = Query(default=None),
    limit: int = Query(default=100, ge=1, le=1000),
    offset: int = Query(default=0, ge=0),
    _: dict = Depends(get_current_user),
    store: PublicDatasetStore = Depends(get_store),
) -> dict:
    rows = store.dataset.get(table)
    if rows is None:
        raise HTTPException(status_code=404, detail=f"Unknown dataset table: {table}")
    filtered = [
        row for row in rows
        if (district_id is None or row.get("district_id") == district_id)
        and (year is None or str(row.get("year", row.get("year_of_record", ""))) == str(year))
        and (status is None or status.lower() in str(row.get("status", row.get("fir_status", row.get("resolution_status", "")))).lower())
        and (category_id is None or row.get("category_id") == category_id)
    ]
    return {"table": table, "items": filtered[offset : offset + limit], "total": len(filtered), "limit": limit, "offset": offset}
