"""Document upload, listing, and deletion routes."""
from typing import List
from fastapi import APIRouter, Depends, UploadFile, File
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.user import User
from app.models.schemas import DocumentOut, UploadResponse
from app.services.document_service import save_uploaded_file, list_documents, delete_document
from app.utils.deps import get_current_user

router = APIRouter(prefix="/api/documents", tags=["Documents"])


@router.post("/upload", response_model=UploadResponse)
def upload_documents(
    files: List[UploadFile] = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Supports multiple file upload (PDF, DOCX, TXT) with drag & drop from the frontend."""
    uploaded = []
    for file in files:
        doc = save_uploaded_file(file, current_user.id, db)
        uploaded.append(DocumentOut.model_validate(doc))

    return UploadResponse(message=f"{len(uploaded)} document(s) uploaded and indexed.", documents=uploaded)


@router.get("", response_model=List[DocumentOut])
def get_documents(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    docs = list_documents(current_user.id, db)
    return [DocumentOut.model_validate(d) for d in docs]


@router.delete("/{doc_id}")
def remove_document(doc_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return delete_document(doc_id, current_user.id, db)
