"""Dashboard statistics and health check routes."""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.user import User
from app.models.document import Document
from app.models.chat import ChatMessage
from app.models.schemas import DashboardStats, DocumentOut
from app.utils.deps import get_current_user

router = APIRouter(prefix="/api", tags=["Dashboard"])


@router.get("/dashboard", response_model=DashboardStats)
def get_dashboard(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    total_documents = db.query(Document).filter(Document.owner_id == current_user.id).count()
    total_chats = db.query(ChatMessage).filter(
        ChatMessage.owner_id == current_user.id, ChatMessage.role == "user"
    ).count()
    recent = (
        db.query(Document)
        .filter(Document.owner_id == current_user.id)
        .order_by(Document.uploaded_at.desc())
        .limit(5)
        .all()
    )
    return DashboardStats(
        total_documents=total_documents,
        total_chats=total_chats,
        recent_uploads=[DocumentOut.model_validate(d) for d in recent],
    )


@router.get("/health")
def health_check():
    return {"status": "ok", "message": "Company RAG Chatbot API is running."}
