from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, status

from ..deps import get_store
from ..schemas import LoginRequest, RefreshRequest, RegisterRequest, TokenResponse
from ..security import decode_token
from ..store import CrimeSphereStore


router = APIRouter(prefix="/auth", tags=["Auth"])


@router.post("/login", response_model=TokenResponse)
def login(payload: LoginRequest, store: CrimeSphereStore = Depends(get_store)) -> dict:
    user = store.authenticate(payload.email, payload.password)
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )
    return user


@router.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
def register(payload: RegisterRequest, store: CrimeSphereStore = Depends(get_store)) -> dict:
    try:
        return store.register_user(
            email=payload.email,
            display_name=payload.display_name,
            password=payload.password,
            role=payload.role,
        )
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=str(exc)) from exc


@router.post("/refresh", response_model=TokenResponse)
def refresh(payload: RefreshRequest, store: CrimeSphereStore = Depends(get_store)) -> dict:
    try:
        token = decode_token(payload.refresh_token)
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid refresh token.",
        ) from exc

    if token.get("type") != "refresh":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Supplied token is not a refresh token.",
        )

    return store.refresh(subject=token["sub"], role=token.get("role", "investigator"))
