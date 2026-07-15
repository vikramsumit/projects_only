# AI-First CRM: HCP Log Interaction Module

This repo is a demoable AI-first CRM module for pharmaceutical field reps logging HCP interactions. The UI uses a classical enterprise healthcare style: warm parchment surfaces, deep navy structure, restrained brass accents, hairline borders, and a subtle ledger-like grid background in both light and dark themes.

## Architecture

- `frontend/`: React 18 + TypeScript + Vite, Redux Toolkit, RTK Query, React Hook Form, Zod, Tailwind, and Inter.
- `backend/`: FastAPI, SQLAlchemy 2.0 async models, Alembic migration, seed data, and a LangGraph-compatible agent wrapper.
- Data flow: the structured form and AI Assistant both mutate the same Redux `interactionDraft` slice. Chat responses return `{ field, value }[]` patches from `/api/agent/message`, and the frontend applies those patches to the form live.
- AI flow: lightweight routing/extraction uses `gemma2-9b-it`; heavier voice-note summaries and follow-up suggestions use `llama-3.3-70b-versatile`. Both are served through Groq via `GROQ_API_KEY`.
- Database: MySQL 8 is the primary target through `mysql+asyncmy://...`; the models avoid MySQL-only field types so the URL can be swapped to Postgres. A local SQLite default is included for quick demo runs.

## Setup

Backend:

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
```

Set `DATABASE_URL` in `backend/.env`. For MySQL, create the database first:

```sql
CREATE DATABASE hcp_crm CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Get a Groq API key from the Groq console, then set `GROQ_API_KEY` in `backend/.env`. Without a key, the app still runs with deterministic demo fallbacks for extraction, summaries, and suggestions.

Run migrations or rely on startup `create_all` for the demo:

```bash
alembic upgrade head
python seed.py
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Frontend:

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open `http://127.0.0.1:5173`.

## Tool Map

| Tool | File | Endpoint(s) |
|---|---|---|
| `log_interaction` | `backend/app/agent/tools.py` | `POST /api/interactions`, `POST /api/agent/message` |
| `edit_interaction` | `backend/app/agent/tools.py` | `PUT /api/interactions/{id}`, `POST /api/agent/message` |
| `search_hcp` | `backend/app/agent/tools.py` | `GET /api/hcps?q=` |
| `search_materials_samples` | `backend/app/agent/tools.py` | `GET /api/materials?q=&type=`, `GET /api/samples?q=` |
| `summarize_voice_note` | `backend/app/agent/tools.py` | `POST /api/voice-note/summarize` |
| `suggest_followup` | `backend/app/agent/tools.py` | `POST /api/interactions/{id}/suggest-followups` |

## Known Limitations

- No authentication by design.
- Voice input is simulated by pasting a transcript and confirming consent; no real speech-to-text is included.
- LangGraph checkpointing is represented by the graph wrapper and session IDs; durable production checkpoint storage can be swapped in later.
- Sample quantity is accepted in the UI schema, while the simple ORM relationship currently stores linked sample items for demo display.
