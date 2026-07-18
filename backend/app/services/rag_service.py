"""
Core Retrieval-Augmented Generation (RAG) service.

Pipeline:
  Upload -> Document Loader -> Text Cleaning -> Chunking -> Embeddings
  -> FAISS Vector Store -> Semantic Search (Top-K) -> Context Injection
  -> Ollama (Llama 3.1) -> Answer + Source Citation

Fully local and free: HuggingFace sentence-transformers for embeddings,
FAISS for vector storage, and Ollama for the LLM.
"""
import re
import shutil
from pathlib import Path
from typing import List, Tuple

from langchain_community.document_loaders import PyPDFLoader, Docx2txtLoader, TextLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_community.vectorstores import FAISS
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_ollama import ChatOllama
from langchain_core.documents import Document as LCDocument

from app.config import settings

# ---------------------------------------------------------------------------
# Embeddings model is expensive to load - instantiate once and reuse.
# ---------------------------------------------------------------------------
_embeddings = None


def get_embeddings() -> HuggingFaceEmbeddings:
    global _embeddings
    if _embeddings is None:
        _embeddings = HuggingFaceEmbeddings(model_name=settings.EMBEDDING_MODEL)
    return _embeddings


def get_llm() -> ChatOllama:
    return ChatOllama(
        base_url=settings.OLLAMA_BASE_URL,
        model=settings.OLLAMA_MODEL,
        temperature=settings.LLM_TEMPERATURE,
    )


# ---------------------------------------------------------------------------
# Loading & Cleaning
# ---------------------------------------------------------------------------
def load_document(file_path: Path, file_type: str) -> List[LCDocument]:
    """Loads a single document based on its extension."""
    if file_type == ".pdf":
        loader = PyPDFLoader(str(file_path))
    elif file_type == ".docx":
        loader = Docx2txtLoader(str(file_path))
    elif file_type == ".txt":
        loader = TextLoader(str(file_path), encoding="utf-8")
    else:
        raise ValueError(f"Unsupported file type: {file_type}")

    docs = loader.load()
    for doc in docs:
        doc.page_content = clean_text(doc.page_content)
    return docs


def clean_text(text: str) -> str:
    """Removes excessive whitespace/newlines and non-printable artifacts."""
    text = re.sub(r"\s+", " ", text)
    text = re.sub(r"[^\x20-\x7E\n]", "", text)
    return text.strip()


# ---------------------------------------------------------------------------
# Chunking
# ---------------------------------------------------------------------------
def chunk_documents(docs: List[LCDocument], source_name: str) -> List[LCDocument]:
    splitter = RecursiveCharacterTextSplitter(
        chunk_size=settings.CHUNK_SIZE,
        chunk_overlap=settings.CHUNK_OVERLAP,
        separators=["\n\n", "\n", ". ", " ", ""],
    )
    chunks = splitter.split_documents(docs)
    for chunk in chunks:
        chunk.metadata["source"] = source_name
    return chunks


# ---------------------------------------------------------------------------
# Vector Store (FAISS) - one global index shared across all documents
# ---------------------------------------------------------------------------
def _index_path() -> Path:
    return settings.VECTORSTORE_DIR / "faiss_index"


def load_vectorstore() -> FAISS | None:
    index_path = _index_path()
    if not (index_path / "index.faiss").exists():
        return None
    return FAISS.load_local(
        str(index_path), get_embeddings(), allow_dangerous_deserialization=True
    )


def add_document_to_vectorstore(file_path: Path, file_type: str, source_name: str) -> int:
    """Loads, cleans, chunks and indexes a document. Returns chunk count."""
    docs = load_document(file_path, file_type)
    chunks = chunk_documents(docs, source_name)

    if not chunks:
        return 0

    store = load_vectorstore()
    if store is None:
        store = FAISS.from_documents(chunks, get_embeddings())
    else:
        store.add_documents(chunks)

    store.save_local(str(_index_path()))
    return len(chunks)


def rebuild_vectorstore_from_scratch(documents: List[Tuple[Path, str, str]]) -> int:
    """
    Rebuilds the entire FAISS index from a list of (file_path, file_type, source_name).
    Used by the admin 'rebuild vector database' feature.
    """
    index_path = _index_path()
    if index_path.exists():
        shutil.rmtree(index_path)

    all_chunks: List[LCDocument] = []
    for file_path, file_type, source_name in documents:
        if not file_path.exists():
            continue
        docs = load_document(file_path, file_type)
        all_chunks.extend(chunk_documents(docs, source_name))

    if not all_chunks:
        return 0

    store = FAISS.from_documents(all_chunks, get_embeddings())
    store.save_local(str(index_path))
    return len(all_chunks)


def delete_vectorstore():
    index_path = _index_path()
    if index_path.exists():
        shutil.rmtree(index_path)


# ---------------------------------------------------------------------------
# Retrieval + Generation
# ---------------------------------------------------------------------------
SYSTEM_PROMPT = """You are an AI assistant trained ONLY on uploaded company documents.

Rules you must always follow:
1. Never generate information outside the retrieved context below.
2. Always answer using the retrieved documents provided.
3. Mention which document(s) the answer came from.
4. If the information is not present in the context, reply EXACTLY:
   "I couldn't find this information in the uploaded company documents."
5. Never hallucinate or make up facts.

Retrieved Context:
{context}

Conversation so far:
{history}
"""


def retrieve_context(query: str, k: int = None) -> List[Tuple[LCDocument, float]]:
    """Semantic search: returns top-k (document_chunk, similarity_score) pairs."""
    store = load_vectorstore()
    if store is None:
        return []
    k = k or settings.TOP_K
    results = store.similarity_search_with_score(query, k=k)
    return results


def build_prompt(query: str, retrieved: List[Tuple[LCDocument, float]], history_text: str) -> str:
    if not retrieved:
        context_text = "No relevant documents were found."
    else:
        context_text = "\n\n".join(
            f"[Source: {doc.metadata.get('source', 'unknown')}]\n{doc.page_content}"
            for doc, _ in retrieved
        )
    system = SYSTEM_PROMPT.format(context=context_text, history=history_text or "None")
    return f"{system}\n\nUser Question: {query}\nAnswer:"


def compute_confidence(retrieved: List[Tuple[LCDocument, float]]) -> float:
    """
    FAISS L2 distance -> lower distance means higher similarity.
    We convert to a rough 0-1 confidence score for UI display.
    """
    if not retrieved:
        return 0.0
    avg_distance = sum(score for _, score in retrieved) / len(retrieved)
    confidence = max(0.0, min(1.0, 1.0 - (avg_distance / 2.0)))
    return round(confidence, 2)


def generate_answer(query: str, history_text: str = "") -> dict:
    """Full RAG pipeline: retrieve -> build prompt -> call Ollama -> return structured answer."""
    retrieved = retrieve_context(query)

    if not retrieved:
        return {
            "answer": "I couldn't find this information in the uploaded company documents.",
            "sources": [],
            "confidence_score": 0.0,
        }

    prompt = build_prompt(query, retrieved, history_text)
    llm = get_llm()
    response = llm.invoke(prompt)
    answer_text = response.content if hasattr(response, "content") else str(response)

    sources = [
        {
            "document_name": doc.metadata.get("source", "unknown"),
            "snippet": doc.page_content[:220] + ("..." if len(doc.page_content) > 220 else ""),
            "score": round(float(score), 4),
        }
        for doc, score in retrieved
    ]

    return {
        "answer": answer_text,
        "sources": sources,
        "confidence_score": compute_confidence(retrieved),
    }


def generate_answer_stream(query: str, history_text: str = ""):
    """Generator that yields streamed tokens from Ollama for the /chat streaming endpoint."""
    retrieved = retrieve_context(query)

    if not retrieved:
        yield "I couldn't find this information in the uploaded company documents."
        return

    prompt = build_prompt(query, retrieved, history_text)
    llm = get_llm()
    for chunk in llm.stream(prompt):
        token = chunk.content if hasattr(chunk, "content") else str(chunk)
        if token:
            yield token
