"""Admin routes: manage the vector database (rebuild, clear)."""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.user import User
from app.services.document_service import rebuild_all
from app.services.rag_service import delete_vectorstore
from app.utils.deps import get_current_user

router = APIRouter(prefix="/api/admin", tags=["Admin"])


@router.post("/rebuild-vector-db")
def rebuild_vector_db(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Re-processes every uploaded document and rebuilds the FAISS index from scratch."""
    return rebuild_all(current_user.id, db)


@router.delete("/vectors")
def clear_vectors(current_user: User = Depends(get_current_user)):
    """Deletes the FAISS index entirely (documents remain on disk and in the DB)."""
    delete_vectorstore()
    return {"message": "Vector store cleared. Run rebuild to re-index your documents."}
