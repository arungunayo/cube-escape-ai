# CubeSearch AI — Local Setup (Temporary / Dev Notes)

> ⚠️ **This is not a production server.** Sessions are stored in memory (`sessions: dict`
> in `server.py`), CORS is wide open (`allow_origins=["*"]`), there's no auth, and
> `profile.json` is saved to disk in plaintext. Restarting the API wipes all chat
> sessions. Treat this purely as a local dev / demo setup.

Repo: [arungunayo/cube-escape-ai](https://github.com/arungunayo/cube-escape-ai)

## What this project is

A career-advisor AI with two interchangeable front ends sharing the same backend logic
(`config.py`, `intake.py`, `agent.py`, `profile.py`, `prompts.py`, `tools.py`):

1. **CLI mode** (`main.py`) — a terminal chat flow ("Career Advisor AI") that:
   - Interviews you about your background (`intake.py`)
   - Critically assesses your profile
   - Searches for relevant companies/jobs/internships/courses
   - Gives a personalized action plan
2. **Web/API mode** (`server.py` + `frontend/`) — a FastAPI backend ("CubeSearch AI API")
   wrapping the same pipeline, paired with a React frontend.

Both modes use **Llama 3.3 70B via Groq** for the LLM, and **Serper** (Google Search API)
for web search/results lookup.

## Prerequisites

- Python 3.10+
- Node.js + npm (only needed for the web frontend, not the CLI)
- A **Groq** API key → https://console.groq.com
- A **Serper** API key → https://serper.dev

## 1. Clone and set up the backend

```bash
git clone https://github.com/arungunayo/cube-escape-ai.git
cd cube-escape-ai

python -m venv venv
source venv/bin/activate      # Windows: venv\Scripts\activate

pip install -r requirements.txt
```

`requirements.txt` only contains `groq`, `requests`, `rich`, `python-dotenv`, `pydantic`.
If you plan to run the **web/API mode**, you also need to install FastAPI and a server
manually, since they're imported in `server.py` but not listed:

```bash
pip install fastapi "uvicorn[standard]"
```

## 2. Add your API keys

Create a `.env` file in the project root (same folder as `main.py`):

```
GROQ_API_KEY=your_groq_key_here
SERPER_API_KEY=your_serper_key_here
```

`config.py` loads these via `python-dotenv` and hardcodes the model as
`llama-3.3-70b-versatile`. Both keys are required — `main.py`'s `check_keys()` will
exit immediately if either is missing (the CLI mode enforces this; the API mode degrades
to a "demo mode" with mock data instead of erroring, see below).

## 3. Run it — CLI mode

```bash
python main.py
```

- If a `profile.json` already exists from a previous run, you'll be asked whether to
  reuse it or start the intake over.
- Press `Ctrl+C` anytime to exit.

## 4. Run it — Web/API mode

**Backend:**

```bash
uvicorn server:app --reload --port 8000
```

- API docs (Swagger UI) are auto-served at `http://localhost:8000/docs`
- Health check: `GET http://localhost:8000/health` → tells you if the backend modules
  (Groq, profile, prompts, tools) imported successfully. If they didn't, the API
  silently falls back to **demo mode** and returns mock/placeholder data instead of
  real LLM output — check your terminal for an `[WARNING] Could not import backend
  modules` line if results look canned.

**Frontend:**

```bash
cd frontend
npm install
npm run dev
```

The backend's CORS is pre-configured for `http://localhost:5173` (Vite default) and
`http://localhost:3000` (CRA default), plus a wildcard `*` — so it'll accept requests
from whichever dev server the frontend uses.

### API endpoints (server.py)

| Method | Path | Purpose |
|---|---|---|
| GET | `/health` | Check if backend modules loaded |
| GET | `/` | API name/version/docs link |
| POST | `/intake/start` | Start a session, get opening advisor message |
| POST | `/intake/chat` | Send a chat message, get advisor reply; flags `intake_complete` once enough info is gathered and extracts a structured profile |
| POST | `/analysis/run` | Run critical analysis on the captured profile (gaps/strengths/weaknesses, readiness tier) |
| POST | `/search/run` | Run Serper-backed search for internships/jobs/courses/companies matched to the profile |
| GET | `/results/{session_id}` | Fetch all stored results + analysis for a session |

Sessions are keyed by a `session_id` string you generate client-side and pass in every
request body — there's no session creation/auth on the server side beyond that.

## Known rough edges (local-only reasons)

- **In-memory sessions** — all chat/profile/analysis state lives in a Python dict;
  restarting `uvicorn` loses everything.
- **No auth** — anyone hitting the API can read/write any `session_id`.
- **CORS wildcard** — `allow_origins` includes `"*"`, fine for local dev, not for
  anything public-facing.
- **Demo-mode fallback** — if `groq`, `config`, `profile`, `prompts`, or `tools` fail to
  import (e.g. missing deps, missing `.env`), the API keeps running but silently serves
  hardcoded mock data instead of erroring loudly.
- **`requirements.txt` is incomplete** — missing `fastapi` and `uvicorn` for web mode
  (see step 1 above).
- **`profile.json`** is written to the project root in plaintext — don't reuse it across
  unrelated people/runs if you care about that data.

## Troubleshooting

- **`Missing API keys: GROQ_API_KEY, SERPER_API_KEY`** (CLI) → your `.env` file isn't in
  the same directory you're running `python main.py` from, or the keys are blank.
- **`/health` shows `backend_available: false`** → check the uvicorn terminal output for
  the actual `ImportError`; usually a missing pip package or `.env` not being picked up
  (FastAPI doesn't auto-exit like the CLI does, so it'll mask the real error in the API
  response).
- **Frontend can't reach the API** → confirm uvicorn is running on port 8000 and that the
  frontend's API base URL (check its config/env file) points to
  `http://localhost:8000`.
