# AlumniConnect FastAPI Service

Local FastAPI service for **semantic mentor matching** and **career guide from curated documents**
using ONNX embeddings (`sentence-transformers/all-MiniLM-L6-v2`, 384 dimensions) via `fastembed`.
Offline default (`local-rag`) needs no API key and no runtime internet after the first model download.

## Setup (Windows PowerShell)

```powershell
cd C:\College Major Project Alumni-Connect\AlumniConnect-Backend
python -m venv ai-service\.venv
.\ai-service\.venv\Scripts\python.exe -m pip install --upgrade pip
.\ai-service\.venv\Scripts\python.exe -m pip install -r ai-service\requirements.txt
copy ai-service\.env.example ai-service\.env   # optional: paste GEMINI_API_KEY for Gemini answers
.\ai-service\.venv\Scripts\python.exe -m uvicorn app:app --app-dir ai-service --port 8000
```

`app.py` auto-loads `ai-service/.env` at startup (real environment variables take precedence).
Or use the project root launcher: `..\start-local.ps1 -WithFrontend` (loads all `.env` files).
`.env` is gitignored — never commit or share it.

Model cache: `%LOCALAPPDATA%\Temp\fastembed_cache` (downloaded once, ~90 MB).

## Curated Knowledge Base

`ai-service/knowledge/*.md` — 8 verified career documents, chunked into ~35 passages and embedded
once at startup:

- `resume-tips.md` — Resume & LinkedIn tips
- `sde-interview-prep.md` — SDE interview preparation roadmap
- `internship-and-projects.md` — Internships, projects & portfolio guidance
- `mentorship-etiquette.md` — How to contact alumni mentors safely
- `data-science-roadmap.md`, `cloud-devops-roadmap.md`, `civil-roadmap.md`,
  `mechanical-and-mba-roadmaps.md` — Domain roadmaps

**Privacy:** no alumni PII is in the knowledge base. Questions and answers pass through PII redaction
(email / phone / ID patterns). Guardrails refuse medical, legal, security or sensitive personal requests.

## Endpoints

| Method | Path | Description |
| --- | --- | --- |
| GET | `/health` | Service/model status, engine, vector size, `knowledgeChunks`, `llmEnabled` |
| POST | `/embed` | **embeddings + MySQL cache**: embed up to 100 texts → `vectors` (384-dim floats) for Spring Boot to persist in `ai_embedding_cache` |
| POST | `/match` | **semantic matching**: Student profile vs candidate alumni embeddings → cosine similarity + reasons; accepts optional `vector` on `student` and each `candidate` (MySQL-cached vectors) |
| POST | `/guidance/ask` | **career guidance**: Question → top-K chunk retrieval → answer built from matching documents + sources |
| GET | `/guidance/topics` | Suggested question chips for the UI |
| GET | `/docs` | Swagger UI |

### MySQL embedding cache integration
Spring Boot stores 384-dim vectors keyed by `SHA-256(model + text)` in MySQL (`ai_embedding_cache`).
On a cache miss it calls `POST /embed`; on a cache hit it sends `vector` inside `/match` so FastAPI
reuses the persisted embedding instead of recomputing. Any alumni verification or profile edit calls
`invalidateAll()` so stale semantic scores cannot be served. FastAPI keeps a small in-process cache
as a second layer; both caches are optional and degrade gracefully to local computation.

### Guidance modes

- **`local-rag` (default):** answer assembled only from retrieved chunks,
  with source titles, snippets and relevance %. 100% offline, no API key needed.
- **Optional `llm-rag`:** generate a free key at https://aistudio.google.com/apikey
  (Google account -> **Create API key**), paste it into `ai-service/.env` as `GEMINI_API_KEY`
  (default `GEMINI_MODEL=gemini-3.5-flash-lite`) and restart uvicorn. Key is sent in the
  `x-goog-api-key` header with one retry for transient HTTP 503; the LLM receives ONLY the retrieved
  context plus a doc-only/no-PII system prompt; on any error it falls back to `local-rag`.
  New auth keys can take ~1 minute to activate (HTTP 401 immediately after creation -> retry).

### Low relevance / guardrails

If no chunk reaches cosine similarity ≥ 0.22, the service honestly replies that verified guidance is
unavailable and suggests asking an alumni mentor rather than guessing.

Spring Boot (`localhost:8081`) calls `/match`, `/guidance/ask`, `/guidance/topics` and `/health` via
built-in `RestClient` with a 1.5 s connect / 3 s read timeout. If this service is down, Spring Boot
falls back to rule-based mentor recommendations and an honest offline guidance message.
Bind to `127.0.0.1` only — this is an internal service, not exposed publicly.
