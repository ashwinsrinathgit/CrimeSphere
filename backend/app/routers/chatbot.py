from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, Query, Response, status

from ..chatbot_service import ChatbotService
from ..deps import get_chatbot_service, get_current_user
from ..schemas import ChatbotMessageRequest, ChatbotRenameRequest


router = APIRouter(prefix="/ai-chatbot", tags=["AI Chatbot"])


@router.get("/conversations")
def list_conversations(query: str | None = Query(default=None, max_length=200), _: dict = Depends(get_current_user), service: ChatbotService = Depends(get_chatbot_service)) -> dict:
    return {"items": service.list(query)}


@router.post("/conversations", status_code=status.HTTP_201_CREATED)
def create_conversation(_: dict = Depends(get_current_user), service: ChatbotService = Depends(get_chatbot_service)) -> dict:
    return service.create()


@router.get("/conversations/{conversation_id}")
def get_conversation(conversation_id: str, _: dict = Depends(get_current_user), service: ChatbotService = Depends(get_chatbot_service)) -> dict:
    try:
        return service.get(conversation_id)
    except KeyError as error:
        raise HTTPException(status_code=404, detail="Conversation not found") from error


@router.patch("/conversations/{conversation_id}")
def rename_conversation(conversation_id: str, payload: ChatbotRenameRequest, _: dict = Depends(get_current_user), service: ChatbotService = Depends(get_chatbot_service)) -> dict:
    try:
        return service.rename(conversation_id, payload.title)
    except KeyError as error:
        raise HTTPException(status_code=404, detail="Conversation not found") from error


@router.delete("/conversations/{conversation_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_conversation(conversation_id: str, _: dict = Depends(get_current_user), service: ChatbotService = Depends(get_chatbot_service)) -> Response:
    service.delete(conversation_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.post("/conversations/{conversation_id}/messages")
async def send_message(conversation_id: str, payload: ChatbotMessageRequest, _: dict = Depends(get_current_user), service: ChatbotService = Depends(get_chatbot_service)) -> dict:
    try:
        return await service.send(conversation_id, payload.content)
    except KeyError as error:
        raise HTTPException(status_code=404, detail="Conversation not found") from error


@router.post("/conversations/{conversation_id}/regenerate")
async def regenerate(conversation_id: str, _: dict = Depends(get_current_user), service: ChatbotService = Depends(get_chatbot_service)) -> dict:
    try:
        return await service.regenerate(conversation_id)
    except KeyError as error:
        raise HTTPException(status_code=404, detail="Conversation not found") from error
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error


@router.post("/conversations/{conversation_id}/continue")
async def continue_response(conversation_id: str, _: dict = Depends(get_current_user), service: ChatbotService = Depends(get_chatbot_service)) -> dict:
    try:
        return await service.continue_response(conversation_id)
    except KeyError as error:
        raise HTTPException(status_code=404, detail="Conversation not found") from error


@router.get("/conversations/{conversation_id}/export")
def export_conversation(conversation_id: str, format: str = Query(default="markdown", pattern="^(markdown|json|pdf)$"), _: dict = Depends(get_current_user), service: ChatbotService = Depends(get_chatbot_service)) -> dict:
    try:
        return service.export(conversation_id, format)
    except KeyError as error:
        raise HTTPException(status_code=404, detail="Conversation not found") from error
