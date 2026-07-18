"""
Application configuration.
Loads settings from environment variables (.env file) with sensible defaults
so the project runs 100% locally and offline, with zero paid services.
"""
import os
from pydantic_settings import BaseSettings
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent


class Settings(BaseSettings):
    # --- App ---
    APP_NAME: str = "Company RAG Chatbot"
    DEBUG: bool = True

    # --- Security / JWT ---
    SECRET_KEY: str = os.getenv("SECRET_KEY", "change-this-secret-key-in-production-please")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24  # 24 hours

    # --- Database ---
    DATABASE_URL: str = f"sqlite:///{BASE_DIR / 'database' / 'app.db'}"

    # --- File Storage ---
    UPLOAD_DIR: Path = BASE_DIR / "uploads"
    VECTORSTORE_DIR: Path = BASE_DIR / "vectorstore"
    ALLOWED_EXTENSIONS: set = {".pdf", ".docx", ".txt"}
    MAX_FILE_SIZE_MB: int = 25

    # --- RAG / Embeddings ---
    EMBEDDING_MODEL: str = "sentence-transformers/all-MiniLM-L6-v2"
    CHUNK_SIZE: int = 1000
    CHUNK_OVERLAP: int = 150
    TOP_K: int = 5

    # --- Ollama / LLM ---
    OLLAMA_BASE_URL: str = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")
    OLLAMA_MODEL: str = os.getenv("OLLAMA_MODEL", "llama3.1:8b")
    LLM_TEMPERATURE: float = 0.1

    # --- CORS ---
    CORS_ORIGINS: list = ["http://localhost:5173", "http://127.0.0.1:5173"]

    class Config:
        env_file = ".env"


settings = Settings()

# Ensure required directories exist at startup
settings.UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
settings.VECTORSTORE_DIR.mkdir(parents=True, exist_ok=True)
(BASE_DIR / "database").mkdir(parents=True, exist_ok=True)
