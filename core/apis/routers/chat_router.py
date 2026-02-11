from fastapi import APIRouter, HTTPException
from core.apis.schemas.requests.chat_request import ChatRequest
from controllers.chat_controller import ChatController

router = APIRouter()

# Initialize controller
chat_controller = ChatController()


@router.post("/chatbot")
async def chat(request: ChatRequest):
    try:
        """
        Create a new chat message.
        - If conversation_id is provided, continues that conversation with context.
        - If conversation_id is not provided, starts a new conversation.
        """
        return await chat_controller.create_chat(request)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/chatbot/conversations")
async def get_all_conversations():
    try:
        """Get all conversations"""
        return chat_controller.get_all_conversations()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/chatbot/conversations/{conversation_id}")
async def get_conversation_by_id(conversation_id: str):
    try:
        """Get a specific conversation by ID with all messages"""
        return chat_controller.get_conversation_by_id(conversation_id)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.delete("/chatbot/conversations/{conversation_id}")
async def delete_conversation(conversation_id: str):
    try:
        """Delete a conversation"""
        return chat_controller.delete_conversation(conversation_id)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
