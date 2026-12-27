"""AlumniConnect FastAPI Service.

Local, offline-capable AI using fastembed + ONNX
sentence-transformers/all-MiniLM-L6-v2 (384-dimensional embeddings).

Mentor matching: POST /match  -> semantic similarity (Spring Boot hybrid 60/40).
Career guide: POST /guidance/ask -> document retrieval over curated
          career knowledge documents, with local retrieval by default
          and optional Gemini answers when GEMINI_API_KEY is configured.
"""

from contextlib import asynccontextmanager
import json
import logging
import os
from pathlib import Path
import re
import time
import urllib.error
import urllib.request

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastembed import TextEmbedding
import numpy as np
from pydantic import BaseModel, Field

MODEL_NAME = "sentence-transformers/all-MiniLM-L6-v2"
ENGINE = "fastembed-onnx"
VECTOR_SIZE = 384
APP_VERSION = "2.0.0"

ROOT = Path(__file__).resolve().parent
KNOWLEDGE_DIR = ROOT / "knowledge"


def _load_dotenv(path: Path) -> None:
    """Load KEY=VALUE lines from a local .env file without overriding real env vars."""
    if not path.is_file():
        return
    for raw in path.read_text(encoding="utf-8").splitlines():
        line = raw.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        key = key.strip()
        value = value.strip().strip('"').strip("'")
        if key and key not in os.environ:
            os.environ[key] = value


_load_dotenv(ROOT / ".env")

GEMINI_API_KEY = os.environ.get("GEMINI_API_KEY", "").strip()
GEMINI_MODEL = os.environ.get("GEMINI_MODEL", "gemini-3.5-flash-lite")
logger = logging.getLogger("alumniconnect.ai")
MIN_RELEVANCE = 0.22  # cosine similarity floor for "verified guidance"
MAX_TOP_K = 5

_model: TextEmbedding | None = None
_embedding_cache: dict[str, np.ndarray] = {}
_knowledge_chunks: list[dict[str, str]] = []
_knowledge_vectors: np.ndarray | None = None

STOPWORDS = {
    "the", "and", "for", "with", "from", "into", "your", "you", "are", "our",
    "work", "working", "help", "looking", "want", "build", "built", "good",
    "strong", "team", "using", "used", "have", "has", "was", "were",
    "this", "that", "will", "can", "all", "any", "get", "new", "senior",
    "junior", "student", "alumni", "mentor", "mentorship", "career", "goal",
    "industry", "department", "skills", "areas", "professional", "experience",
}

SUGGESTED_TOPICS = [
    "How should I prepare for SDE interviews?",
    "Give me resume and LinkedIn tips",
    "How do I request mentorship from an alumni?",
    "Data science roadmap for a CSE student",
    "How to build a strong project portfolio for internships?",
    "Cloud and DevOps roadmap",
    "Civil engineering career preparation",
    "Campus placement preparation checklist",
]

PII_PATTERNS = [
    (re.compile(r"[\w.+-]+@[\w-]+\.[\w.-]+"), "[email redacted]"),
    (re.compile(r"\b(?:\+?91[\s-]?)?[6-9]\d{9}\b"), "[phone redacted]"),
    (re.compile(r"\b\d{4}\s?\d{4}\s?\d{4}\b"), "[id redacted]"),
]

OFF_TOPIC_PATTERNS = re.compile(
    r"\b(medical|diagnos|medicine|prescription|therapy|legal advice|lawsuit|"
    r"divorce|tax evasion|hack|crack password|otp|bank account|password)\b",
    re.IGNORECASE,
)


def redact_pii(text: str) -> str:
    for pattern, replacement in PII_PATTERNS:
        text = pattern.sub(replacement, text)
    return text


def get_model() -> TextEmbedding:
    global _model
    if _model is None:
        _model = TextEmbedding(MODEL_NAME)
    return _model


def embed(texts: list[str]) -> np.ndarray:
    cleaned = [(t or "").strip() or "alumni mentor professional profile" for t in texts]
    missing = [t for t in dict.fromkeys(cleaned) if t not in _embedding_cache]
    if missing:
        for text, vector in zip(missing, get_model().embed(missing)):
            _embedding_cache[text] = np.asarray(vector, dtype=np.float32)
    return np.vstack([_embedding_cache[t] for t in cleaned])


def cosine_scores(a: np.ndarray, b: np.ndarray) -> np.ndarray:
    denom = np.linalg.norm(a, axis=1, keepdims=True) * np.linalg.norm(b, axis=1, keepdims=True).T
    denom = np.maximum(denom, 1e-8)
    return np.divide(a @ b.T, denom)


def shared_themes(student_text: str, candidate_text: str, limit: int = 3) -> list[str]:
    tokens_a = set(re.findall(r"[a-z0-9+.#]{3,}", student_text.lower()))
    tokens_b = set(re.findall(r"[a-z0-9+.#]{3,}", candidate_text.lower()))
    shared = [t for t in (tokens_a & tokens_b) if t not in STOPWORDS]
    shared.sort(key=lambda t: (-len(t), t))
    return shared[:limit]


def split_paragraph(paragraph: str, max_chars: int = 460) -> list[str]:
    if len(paragraph) <= max_chars:
        return [paragraph]
    sentences = re.split(r"(?<=[.!?])\s+", paragraph)
    chunks: list[str] = []
    current = ""
    for sentence in sentences:
        if current and len(current) + len(sentence) + 1 > max_chars:
            chunks.append(current.strip())
            current = sentence
        else:
            current = f"{current} {sentence}".strip()
    if current:
        chunks.append(current.strip())
    return chunks


def load_knowledge() -> list[dict[str, str]]:
    """Load curated markdown documents from ai-service/knowledge into chunks."""
    chunks: list[dict[str, str]] = []
    if not KNOWLEDGE_DIR.exists():
        return chunks
    for path in sorted(KNOWLEDGE_DIR.glob("*.md")):
        title = path.stem.replace("-", " ").title()
        section = title
        paragraphs: list[str] = []
        for line in path.read_text(encoding="utf-8").splitlines():
            stripped = line.strip()
            if not stripped:
                continue
            if stripped.startswith("# "):
                title = stripped[2:].strip()
                section = title
            elif stripped.startswith("## "):
                section = stripped[3:].strip()
            else:
                paragraphs.append(stripped)
        for paragraph in paragraphs:
            for part in split_paragraph(paragraph):
                chunks.append({"title": title, "section": section, "text": part})
    return chunks


def knowledge_embed_text(chunk: dict[str, str]) -> str:
    """Include document title + section in the embedded text for stronger topical retrieval."""
    return f"{chunk['title']}. {chunk['section']}. {chunk['text']}"


def init_knowledge() -> int:
    global _knowledge_chunks, _knowledge_vectors
    _knowledge_chunks = load_knowledge()
    _knowledge_vectors = (
        embed([knowledge_embed_text(c) for c in _knowledge_chunks]) if _knowledge_chunks else None
    )
    return len(_knowledge_chunks)


def build_local_answer(question: str, top: list[tuple[dict[str, str], float]]) -> str:
    """Offline answer assembled ONLY from retrieved chunks."""
    clean_q = redact_pii(question.strip())
    lines = [
        f"Career guidance from the docs for: \"{clean_q[:180]}\"",
        "",
        "Based on AlumniConnect's verified career knowledge base:",
    ]
    for idx, (chunk, score) in enumerate(top, 1):
        label = chunk["section"] if chunk["section"] == chunk["title"] else f"{chunk['title']} - {chunk['section']}"
        lines.append(f"{idx}. {label} (relevance {int(round(score * 100))}%)")
        lines.append(f"   {chunk['text']}")
    lines.append("")
    lines.append(
        "Next step: discuss your specific situation with a verified alumni mentor in "
        "Find Mentors. This guidance is supplementary and does not replace human mentor or faculty advice."
    )
    return "\n".join(lines)


def try_gemini(question: str, context: str) -> str | None:
    """Optional Gemini answer via REST API; returns None on any failure."""
    if not GEMINI_API_KEY:
        return None
    system_instruction = (
        "You are AlumniConnect's career guidance assistant. Answer ONLY using the provided "
        "CONTEXT documents. Be concise, practical and structured (short numbered steps). "
        "Cite the source title for each point. If the context does not contain the answer, "
        "say you do not have verified guidance. Never invent facts, never share personal "
        "data, and never give legal, medical or financial-advice claims. "
        "Remind the student to confirm decisions with a human alumni mentor or faculty member."
    )
    payload = {
        "systemInstruction": {"parts": [{"text": system_instruction}]},
        "contents": [{"parts": [{"text": f"QUESTION: {redact_pii(question)}\n\nCONTEXT:\n{context}"}]}],
        "generationConfig": {"maxOutputTokens": 700},
    }
    url = (
        f"https://generativelanguage.googleapis.com/v1beta/models/"
        f"{GEMINI_MODEL}:generateContent"
    )
    for attempt in range(2):  # one retry for transient 503 high-demand responses
        try:
            req = urllib.request.Request(
                url,
                data=json.dumps(payload).encode("utf-8"),
                headers={"Content-Type": "application/json", "x-goog-api-key": GEMINI_API_KEY},
                method="POST",
            )
            with urllib.request.urlopen(req, timeout=12) as response:
                body = json.loads(response.read().decode("utf-8"))
            text = body["candidates"][0]["content"]["parts"][0]["text"].strip()
            return redact_pii(text) if text else None
        except urllib.error.HTTPError as ex:
            if ex.code == 503 and attempt == 0:
                time.sleep(0.8)
                continue
            logger.warning("Gemini answer failed (HTTP %s); falling back to local-rag", ex.code)
            return None
        except (urllib.error.URLError, KeyError, IndexError, ValueError, TimeoutError) as ex:
            logger.warning("Gemini answer failed (%s); falling back to local-rag", ex)
            return None
    return None


# ---------- Mentor matching schemas ----------


class StudentPayload(BaseModel):
    careerGoal: str = ""
    preferredIndustry: str = ""
    interests: str = ""
    skills: list[str] = Field(default_factory=list)
    department: str = ""
    vector: list[float] | None = None  # optional cached embedding from Spring Boot / MySQL


class CandidatePayload(BaseModel):
    alumniId: int
    text: str = ""
    skills: list[str] = Field(default_factory=list)
    department: str = ""
    vector: list[float] | None = None  # optional cached embedding from Spring Boot / MySQL


class EmbedRequest(BaseModel):
    texts: list[str] = Field(..., min_length=1, max_length=100)


class EmbedResponse(BaseModel):
    model: str
    engine: str
    vectorSize: int
    vectors: list[list[float]]


class MatchRequest(BaseModel):
    student: StudentPayload
    candidates: list[CandidatePayload] = Field(default_factory=list)


class MatchItem(BaseModel):
    alumniId: int
    semanticScore: int
    aiReason: str


class MatchResponse(BaseModel):
    model: str
    engine: str
    vectorSize: int
    matches: list[MatchItem]


# ---------- Career guidance schemas ----------


class GuidanceRequest(BaseModel):
    question: str = Field(..., min_length=3, max_length=1000)
    topK: int = Field(default=3, ge=1, le=MAX_TOP_K)


class GuidanceSource(BaseModel):
    title: str
    section: str
    snippet: str
    score: int


class GuidanceResponse(BaseModel):
    answer: str
    sources: list[GuidanceSource]
    mode: str
    retrievedCount: int
    model: str
    engine: str
    vectorSize: int
    disclaimer: str
    topics: list[str] = Field(default_factory=list)


@asynccontextmanager
async def lifespan(_app: FastAPI):
    get_model()  # warm up at startup so the first /match or /guidance call is fast
    init_knowledge()  # embed curated career docs once at startup
    yield


app = FastAPI(title="AlumniConnect FastAPI Service", version=APP_VERSION, lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:8081", "http://localhost:5173"],
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)


@app.get("/health")
def health():
    return {
        "status": "ok",
        "version": APP_VERSION,
        "model": MODEL_NAME,
        "engine": ENGINE,
        "vectorSize": VECTOR_SIZE,
        "loaded": _model is not None,
        "knowledgeChunks": len(_knowledge_chunks),
        "llmEnabled": bool(GEMINI_API_KEY),
    }


@app.get("/guidance/topics")
def guidance_topics():
    return {"topics": SUGGESTED_TOPICS}


def _vector_or_embed(text: str, cached: list[float] | None) -> np.ndarray:
    """Use Spring Boot's MySQL-cached vector when valid; otherwise compute locally."""
    if cached is not None and len(cached) == VECTOR_SIZE:
        return np.asarray(cached, dtype=np.float32).reshape(1, VECTOR_SIZE)
    return embed([text])


@app.post("/embed", response_model=EmbedResponse)
def embed_texts(payload: EmbedRequest) -> EmbedResponse:
    """Embed texts with MiniLM ONNX so Spring Boot can persist vectors in MySQL."""
    vectors = embed(payload.texts)
    return EmbedResponse(
        model=MODEL_NAME,
        engine=ENGINE,
        vectorSize=VECTOR_SIZE,
        vectors=vectors.tolist(),
    )


@app.post("/match", response_model=MatchResponse)
def match(payload: MatchRequest) -> MatchResponse:
    s = payload.student
    student_text = " ".join([
        s.careerGoal or "",
        s.preferredIndustry or "",
        s.interests or "",
        " ".join(s.skills or []),
        s.department or "",
    ]).strip()

    if not payload.candidates or not student_text:
        return MatchResponse(model=MODEL_NAME, engine=ENGINE, vectorSize=VECTOR_SIZE, matches=[])

    candidate_texts = []
    for candidate in payload.candidates:
        candidate_texts.append(" ".join([
            candidate.text or "",
            " ".join(candidate.skills or []),
            candidate.department or "",
        ]).strip())

    student_vector = _vector_or_embed(student_text, s.vector)
    candidate_vectors = np.vstack([
        _vector_or_embed(candidate_texts[i], candidate.vector)
        for i, candidate in enumerate(payload.candidates)
    ])
    similarity = cosine_scores(student_vector, candidate_vectors)[0]
    matches: list[MatchItem] = []

    for index, (candidate, score) in enumerate(zip(payload.candidates, similarity)):
        semantic = int(round(max(0.0, float(score)) * 100))
        semantic = max(0, min(100, semantic))
        themes = shared_themes(student_text, candidate_texts[index])
        strength = "Strong" if semantic >= 65 else "Good" if semantic >= 40 else "Moderate"
        if themes:
            reason = f"AI semantic match ({strength}, {semantic}%): shared themes - {', '.join(themes)}"
        else:
            reason = f"AI semantic match ({strength}, {semantic}%): aligned with your career goal and profile context"
        matches.append(MatchItem(alumniId=candidate.alumniId, semanticScore=semantic, aiReason=reason))

    matches.sort(key=lambda item: item.semanticScore, reverse=True)
    return MatchResponse(model=MODEL_NAME, engine=ENGINE, vectorSize=VECTOR_SIZE, matches=matches)


@app.post("/guidance/ask", response_model=GuidanceResponse)
def guidance_ask(payload: GuidanceRequest) -> GuidanceResponse:
    raw_question = payload.question.strip()
    clean_question = redact_pii(raw_question)
    disclaimer = (
        "AI Career Guide is supplementary and never replaces a human alumni mentor or faculty member."
    )
    base = dict(model=MODEL_NAME, engine=ENGINE, vectorSize=VECTOR_SIZE, topics=SUGGESTED_TOPICS)

    if OFF_TOPIC_PATTERNS.search(clean_question):
        return GuidanceResponse(
            answer=(
                "I can only help with career, resume, interview, internship, project and mentorship "
                "guidance from AlumniConnect's verified knowledge base. I cannot assist with medical, "
                "legal, security or personal sensitive requests. Please reach out to a verified alumni "
                "mentor or faculty member for personal advice."
            ),
            sources=[], mode="guardrail", retrievedCount=0, disclaimer=disclaimer, **base,
        )

    if not _knowledge_chunks or _knowledge_vectors is None:
        init_knowledge()

    if not _knowledge_chunks or _knowledge_vectors is None:
        return GuidanceResponse(
            answer="The curated career knowledge base is currently empty. Please contact an admin or alumni mentor.",
            sources=[], mode="local-rag", retrievedCount=0, disclaimer=disclaimer, **base,
        )

    similarity = cosine_scores(embed([clean_question]), _knowledge_vectors)[0]
    ranked = sorted(
        zip(_knowledge_chunks, [float(v) for v in similarity]),
        key=lambda pair: pair[1],
        reverse=True,
    )
    top: list[tuple[dict[str, str], float]] = []
    section_counts: dict[str, int] = {}
    for chunk, score in ranked:
        if score < MIN_RELEVANCE:
            break
        section = chunk["section"]
        if section_counts.get(section, 0) >= 2:
            continue
        section_counts[section] = section_counts.get(section, 0) + 1
        top.append((chunk, score))
        if len(top) >= payload.topK:
            break

    if not top:
        return GuidanceResponse(
            answer=(
                "I don't have verified guidance for this in AlumniConnect's curated career knowledge base, "
                "so I won't guess. Try asking about resume tips, SDE interview prep, career domain roadmaps, "
                "internships/projects, or how to contact alumni mentors — or request a verified mentor "
                "in 'Find Mentors' for a personalised answer."
            ),
            sources=[], mode="local-rag", retrievedCount=0, disclaimer=disclaimer, **base,
        )

    sources = [
        GuidanceSource(
            title=chunk["title"],
            section=chunk["section"],
            snippet=chunk["text"][:240] + ("..." if len(chunk["text"]) > 240 else ""),
            score=max(0, min(100, int(round(score * 100)))),
        )
        for chunk, score in top
    ]

    context = "\n\n".join(f"[{chunk['title']} / {chunk['section']}]\n{chunk['text']}" for chunk, _ in top)
    answer = try_gemini(clean_question, context)
    mode = "llm-rag" if answer else "local-rag"
    if not answer:
        answer = build_local_answer(clean_question, top)

    return GuidanceResponse(
        answer=answer,
        sources=sources,
        mode=mode,
        retrievedCount=len(top),
        disclaimer=disclaimer,
        **base,
    )
