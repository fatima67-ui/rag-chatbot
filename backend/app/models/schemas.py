"""Pydantic schemas used across the API for request/response validation."""
from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime


# ---------- Auth ----------
class SignupRequest(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(..., min_length=6, max_length=100)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: "UserOut"


class UserOut(BaseModel):
    id: int
    full_name: str
    email: EmailStr
    created_at: datetime

    class Config:
        from_attributes = True


TokenResponse.model_rebuild()


# ---------- Documents ----------
class DocumentOut(BaseModel):
    id: int
    filename: str
    file_type: str
    file_size_kb: float
    chunk_count: int
    indexed: int
    uploaded_at: datetime

    class Config:
        from_attributes = True


class UploadResponse(BaseModel):
    message: str
    documents: List[DocumentOut]


# ---------- Chat ----------
class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=4000)
    session_id: Optional[str] = "default"
    stream: bool = False


class SourceChunk(BaseModel):
    document_name: str
    snippet: str
    score: float


class ChatResponse(BaseModel):
    answer: str
    sources: List[SourceChunk]
    confidence_score: float
    session_id: str


class ChatHistoryItem(BaseModel):
    role: str
    content: str
    sources: Optional[str] = None
    confidence_score: Optional[float] = None
    created_at: datetime

    class Config:
        from_attributes = True


# ---------- Dashboard ----------
class DashboardStats(BaseModel):
    total_documents: int
    total_chats: int
    recent_uploads: List[DocumentOut]
