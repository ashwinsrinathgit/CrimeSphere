from __future__ import annotations

from fastapi import APIRouter, Depends

from ..deps import get_current_user, get_store, require_roles
from ..store import CrimeSphereStore


router = APIRouter(tags=["Administration"])


@router.get("/admin/overview")
def get_admin_overview(
    _: dict = Depends(get_current_user),
    store: CrimeSphereStore = Depends(get_store),
) -> dict:
    return store.admin_overview()


@router.get("/users")
def get_users(
    _: dict = Depends(get_current_user),
    store: CrimeSphereStore = Depends(get_store),
) -> dict:
    return {"items": store.admin_overview()["users"]}


@router.get("/roles")
def get_roles(
    _: dict = Depends(require_roles("admin", "supervisor")),
    store: CrimeSphereStore = Depends(get_store),
) -> dict:
    return {"items": store.admin_overview()["roles"]}


@router.get("/audit-logs")
def get_audit_logs(
    _: dict = Depends(require_roles("admin", "supervisor")),
    store: CrimeSphereStore = Depends(get_store),
) -> dict:
    return {"items": store.admin_overview()["audit_logs"]}


@router.get("/system-health")
def get_system_health(
    _: dict = Depends(get_current_user),
    store: CrimeSphereStore = Depends(get_store),
) -> dict:
    return store.admin_overview()["system_health"]
