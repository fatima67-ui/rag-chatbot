"""File type and size validation helpers for document uploads."""
from pathlib import Path
from fastapi import UploadFile, HTTPException, status
from app.config import settings


def validate_file(file: UploadFile) -> str:
    """Validates extension. Returns the lowercase extension (e.g. '.pdf')."""
    ext = Path(file.filename).suffix.lower()
    if ext not in settings.ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported file type '{ext}'. Allowed: {', '.join(settings.ALLOWED_EXTENSIONS)}",
        )
    return ext


def validate_file_size(size_bytes: int):
    max_bytes = settings.MAX_FILE_SIZE_MB * 1024 * 1024
    if size_bytes > max_bytes:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"File too large. Max allowed size is {settings.MAX_FILE_SIZE_MB}MB.",
        )
