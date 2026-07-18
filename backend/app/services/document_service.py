"""Business logic for uploading, listing, and deleting documents."""
import shutil
from pathlib import Path
from sqlalchemy.orm import Session
from fastapi import UploadFile, HTTPException, status

from app.config import settings
from app.models.document import Document
from app.utils.file_validation import validate_file, validate_file_size
from app.services.rag_service import add_document_to_vectorstore, rebuild_vectorstore_from_scratch


def save_uploaded_file(file: UploadFile, owner_id: int, db: Session) -> Document:
    ext = validate_file(file)

    file.file.seek(0, 2)
    size_bytes = file.file.tell()
    file.file.seek(0)
    validate_file_size(size_bytes)

    user_dir = settings.UPLOAD_DIR / str(owner_id)
    user_dir.mkdir(parents=True, exist_ok=True)

    dest_path = user_dir / file.filename
    with dest_path.open("wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    document = Document(
        filename=file.filename,
        stored_path=str(dest_path),
        file_type=ext.replace(".", ""),
        file_size_kb=round(size_bytes / 1024, 2),
        chunk_count=0,
        indexed=0,
        owner_id=owner_id,
    )
    db.add(document)
    db.commit()
    db.refresh(document)

    # Index into the vector store immediately
    try:
        chunk_count = add_document_to_vectorstore(dest_path, ext, file.filename)
        document.chunk_count = chunk_count
        document.indexed = 1
        db.commit()
        db.refresh(document)
    except Exception as e:
        # Document is saved and tracked even if indexing fails; admin can rebuild later.
        document.indexed = 0
        db.commit()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"File uploaded but indexing failed: {str(e)}",
        )

    return document


def list_documents(owner_id: int, db: Session):
    return db.query(Document).filter(Document.owner_id == owner_id).order_by(Document.uploaded_at.desc()).all()


def delete_document(doc_id: int, owner_id: int, db: Session):
    document = db.query(Document).filter(Document.id == doc_id, Document.owner_id == owner_id).first()
    if not document:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Document not found.")

    file_path = Path(document.stored_path)
    if file_path.exists():
        file_path.unlink()

    db.delete(document)
    db.commit()

    # Rebuild vector store without the deleted document to keep the index accurate
    remaining_docs = db.query(Document).filter(Document.owner_id == owner_id).all()
    doc_tuples = [
        (Path(d.stored_path), f".{d.file_type}", d.filename) for d in remaining_docs
    ]
    rebuild_vectorstore_from_scratch(doc_tuples)

    return {"message": "Document deleted and vector index rebuilt."}


def rebuild_all(owner_id: int, db: Session):
    documents = db.query(Document).filter(Document.owner_id == owner_id).all()
    doc_tuples = [
        (Path(d.stored_path), f".{d.file_type}", d.filename) for d in documents
    ]
    total_chunks = rebuild_vectorstore_from_scratch(doc_tuples)

    for d in documents:
        d.indexed = 1
    db.commit()

    return {"message": "Vector database rebuilt successfully.", "total_chunks": total_chunks}
