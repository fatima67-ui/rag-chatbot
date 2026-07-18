"""Chat routes: send a message through the RAG pipeline, get history, clear chat."""
import json
from typing import List
from fastapi import APIRouter, Depends
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.user import User
from app.models.chat import ChatMessage
from app.models.schemas import ChatRequest, ChatResponse, SourceChunk, ChatHistoryItem
from app.services.rag_service import generate_answer, generate_answer_stream
from app.utils.deps import get_current_user

router = APIRouter(prefix="/api/chat", tags=["Chat"])


def _build_history_text(owner_id: int, session_id: str, db: Session, limit: int = 6) -> str:
    """Builds a short text summary of recent turns for conversation memory."""
    recent = (
        db.query(ChatMessage)
        .filter(ChatMessage.owner_id == owner_id, ChatMessage.session_id == session_id)
        .order_by(ChatMessage.created_at.desc())
        .limit(limit)
        .all()
    )
    recent.reverse()
    lines = [f"{m.role}: {m.content}" for m in recent]
    return "\n".join(lines)


@router.post("", response_model=ChatResponse)
def chat(payload: ChatRequest, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    history_text = _build_history_text(current_user.id, payload.session_id, db)

    # Save user message
    user_msg = ChatMessage(
        session_id=payload.session_id,
        role="user",
        content=payload.message,
        owner_id=current_user.id,
    )
    db.add(user_msg)
    db.commit()

    result = generate_answer(payload.message, history_text)

    # Save assistant message
    assistant_msg = ChatMessage(
        session_id=payload.session_id,
        role="assistant",
        content=result["answer"],
        sources=json.dumps(result["sources"]),
        confidence_score=result["confidence_score"],
        owner_id=current_user.id,
    )
    db.add(assistant_msg)
    db.commit()

    return ChatResponse(
        answer=result["answer"],
        sources=[SourceChunk(**s) for s in result["sources"]],
        confidence_score=result["confidence_score"],
        session_id=payload.session_id,
    )


@router.post("/stream")
def chat_stream(payload: ChatRequest, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Streaming variant used by the frontend for the typing-animation effect."""
    history_text = _build_history_text(current_user.id, payload.session_id, db)

    user_msg = ChatMessage(
        session_id=payload.session_id,
        role="user",
        content=payload.message,
        owner_id=current_user.id,
    )
    db.add(user_msg)
    db.commit()

    def token_generator():
        full_answer = ""
        for token in generate_answer_stream(payload.message, history_text):
            full_answer += token
            yield f"data: {json.dumps({'token': token})}\n\n"

        assistant_msg = ChatMessage(
            session_id=payload.session_id,
            role="assistant",
            content=full_answer,
            owner_id=current_user.id,
        )
        db.add(assistant_msg)
        db.commit()
        yield f"data: {json.dumps({'done': True})}\n\n"

    return StreamingResponse(token_generator(), media_type="text/event-stream")


@router.get("/history/{session_id}", response_model=List[ChatHistoryItem])
def get_history(session_id: str, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    messages = (
        db.query(ChatMessage)
        .filter(ChatMessage.owner_id == current_user.id, ChatMessage.session_id == session_id)
        .order_by(ChatMessage.created_at.asc())
        .all()
    )
    return [ChatHistoryItem.model_validate(m) for m in messages]


@router.delete("/history/{session_id}")
def clear_history(session_id: str, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    db.query(ChatMessage).filter(
        ChatMessage.owner_id == current_user.id, ChatMessage.session_id == session_id
    ).delete()
    db.commit()
    return {"message": "Chat history cleared."}
