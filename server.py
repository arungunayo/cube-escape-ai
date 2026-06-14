"""
CubeSearch AI — FastAPI Backend
Wraps the existing intake/agent/tools pipeline for the React frontend.
Run: uvicorn server:app --reload --port 8000

Place this file in the same directory as agent.py, intake.py, tools.py, etc.
"""

import json
import sys
import os
from typing import Optional

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

# ── Add the project directory to path ──────────────────────────────────────
# When running from the frontend directory, adjust this path:
# sys.path.insert(0, "../")  # if server.py is inside cube-search-frontend/
# Or just place server.py alongside agent.py and run from there.

try:
    from groq import Groq
    import config
    from profile import Profile
    from prompts import INTAKE_SYSTEM_PROMPT, EXTRACTION_PROMPT, ANALYSIS_SYSTEM_PROMPT, FINAL_REPORT_PROMPT
    from tools import search_all, format_results_for_prompt, get_eligibility_context
    BACKEND_AVAILABLE = True
except ImportError as e:
    print(f"[WARNING] Could not import backend modules: {e}")
    print("[WARNING] Running in demo mode — real analysis won't work.")
    BACKEND_AVAILABLE = False

app = FastAPI(title="CubeSearch AI API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── In-memory session store ─────────────────────────────────────────────────
sessions: dict[str, dict] = {}  # session_id → { messages, profile, analysis, results }


# ── Request/Response models ─────────────────────────────────────────────────
class StartRequest(BaseModel):
    session_id: str

class ChatRequest(BaseModel):
    session_id: str
    message: str

class RunRequest(BaseModel):
    session_id: str


# ── Groq helpers ────────────────────────────────────────────────────────────
def _groq_chat(system: str, messages: list[dict], temperature: float = 0.7) -> str:
    if not BACKEND_AVAILABLE:
        return "Backend not available — running in demo mode."
    client = Groq(api_key=config.GROQ_API_KEY)
    full_messages = [{"role": "system", "content": system}] + messages
    resp = client.chat.completions.create(
        model=config.GROQ_MODEL,
        messages=full_messages,
        temperature=temperature,
    )
    return resp.choices[0].message.content


# ── Routes ──────────────────────────────────────────────────────────────────

@app.get("/health")
def health():
    return {"status": "ok", "backend_available": BACKEND_AVAILABLE}


@app.post("/intake/start")
def intake_start(req: StartRequest):
    """Initialize a session and get the opening advisor message."""
    session = {
        "messages": [],        # chat history (no system prompt)
        "profile": None,
        "analysis": None,
        "search_results": None,
    }
    sessions[req.session_id] = session

    if not BACKEND_AVAILABLE:
        opening = "Hi! I'm your CubeSearch AI career advisor. I'll ask you some questions to understand your background and find opportunities tailored to you. Let's start — what's your name and what are you currently studying?"
    else:
        try:
            opening_raw = _groq_chat(INTAKE_SYSTEM_PROMPT, [], temperature=0.7)
            opening = opening_raw.replace("[INTAKE_COMPLETE]", "").strip()
        except Exception as e:
            opening = "Hi! I'm your CubeSearch AI career advisor. Let's start — what's your name and what field are you in?"

    session["messages"].append({"role": "assistant", "content": opening})
    return {"message": opening}


@app.post("/intake/chat")
def intake_chat(req: ChatRequest):
    """Send a user message and get the advisor's response."""
    if req.session_id not in sessions:
        raise HTTPException(status_code=404, detail="Session not found. Call /intake/start first.")

    session = sessions[req.session_id]
    session["messages"].append({"role": "user", "content": req.message})

    if not BACKEND_AVAILABLE:
        # Demo mode
        session["messages"].append({"role": "assistant", "content": "Thanks! (Demo mode — backend not connected) [INTAKE_COMPLETE]"})
        return {
            "message": "Thanks for sharing! I have enough to build your profile. Let me analyze it now.",
            "intake_complete": True,
            "profile": {},
        }

    try:
        response_raw = _groq_chat(INTAKE_SYSTEM_PROMPT, session["messages"], temperature=0.7)
        intake_done = "[INTAKE_COMPLETE]" in response_raw
        response_clean = response_raw.replace("[INTAKE_COMPLETE]", "").strip()

        session["messages"].append({"role": "assistant", "content": response_clean})

        profile_data = {}
        if intake_done:
            # Extract profile from conversation
            transcript = "\n\n".join(
                f"{'Counselor' if m['role'] == 'assistant' else 'User'}: {m['content']}"
                for m in session["messages"]
            )
            extraction_messages = [{"role": "user", "content": f"Extract the profile from this conversation:\n\n{transcript}"}]
            raw = _groq_chat(EXTRACTION_PROMPT, extraction_messages, temperature=0.0)
            raw = raw.strip().lstrip("```json").lstrip("```").rstrip("```").strip()
            try:
                profile_data = json.loads(raw)
                session["profile"] = Profile(**profile_data).model_dump()
            except Exception:
                session["profile"] = profile_data

        return {
            "message": response_clean,
            "intake_complete": intake_done,
            "profile": session.get("profile"),
        }

    except Exception as e:
        return {"message": f"Error: {str(e)}", "intake_complete": False}


@app.post("/analysis/run")
def run_analysis(req: RunRequest):
    """Run critical analysis on the captured profile."""
    if req.session_id not in sessions:
        raise HTTPException(status_code=404, detail="Session not found.")

    session = sessions[req.session_id]
    if not session.get("profile"):
        raise HTTPException(status_code=400, detail="No profile captured yet.")

    if not BACKEND_AVAILABLE:
        mock_analysis = {
            "readiness_tier": "fresher",
            "critical_gaps": ["System Design", "DSA problem-solving", "No production project"],
            "agent_strengths": ["Python skills", "Self-awareness"],
            "agent_weaknesses": ["No internship", "SQL weak"],
        }
        session["analysis"] = mock_analysis
        return {"analysis": mock_analysis, "analysis_text": "Demo analysis complete."}

    try:
        profile = Profile(**session["profile"])
        summary = profile.to_summary()

        analysis_text = _groq_chat(
            ANALYSIS_SYSTEM_PROMPT,
            [{"role": "user", "content": f"Here is the candidate's profile:\n\n{summary}\n\nGive your critical analysis."}],
            temperature=0.4,
        )

        # Extract structured data
        extraction_prompt = f"""
Given this career analysis:
{analysis_text}

Extract and return ONLY a JSON object with these keys:
{{
  "readiness_tier": "fresher" | "junior" | "mid",
  "critical_gaps": [list of 3-6 specific skill/experience gaps],
  "agent_strengths": [list of 2-4 genuine strengths],
  "agent_weaknesses": [list of 3-5 specific weaknesses]
}}
Return ONLY the JSON. No markdown, no explanation.
"""
        raw = _groq_chat("You are a JSON extraction engine. Return only valid JSON.", [{"role": "user", "content": extraction_prompt}], temperature=0.0)
        raw = raw.strip().lstrip("```json").lstrip("```").rstrip("```").strip()
        parsed = json.loads(raw)

        # Update profile with derived fields
        profile.readiness_tier = parsed.get("readiness_tier")
        profile.critical_gaps = parsed.get("critical_gaps", [])
        profile.agent_strengths = parsed.get("agent_strengths", [])
        profile.agent_weaknesses = parsed.get("agent_weaknesses", [])
        session["profile"] = profile.model_dump()
        session["analysis"] = parsed
        session["analysis_text"] = analysis_text

        return {"analysis": parsed, "analysis_text": analysis_text}

    except Exception as e:
        return {"analysis": {}, "error": str(e)}


@app.post("/search/run")
def run_search(req: RunRequest):
    """Run market research search."""
    if req.session_id not in sessions:
        raise HTTPException(status_code=404, detail="Session not found.")

    session = sessions[req.session_id]

    if not BACKEND_AVAILABLE or not session.get("profile"):
        # Return mock data
        from datetime import datetime
        mock = {
            "internships": [
                {"title": "Frontend Developer Intern", "snippet": "React projects, ₹15k/month stipend, 3 months", "link": "https://internshala.com", "direct_listing": True},
                {"title": "Python Backend Intern", "snippet": "Django/FastAPI. Remote friendly.", "link": "https://unstop.com", "direct_listing": False},
                {"title": "Open Source – GSSoC 2025", "snippet": "Summer program for students. No experience required.", "link": "https://gssoc.girlscript.tech", "direct_listing": False},
            ],
            "jobs": [
                {"title": "Associate Engineer – TCS", "snippet": "Fresher batch 2025. Training included.", "link": "https://tcs.com/careers", "direct_listing": False},
            ],
            "courses": [
                {"skill": "DSA", "platform": "Coursera", "title": "Algorithms Specialization", "link": "https://coursera.org/learn/algorithms-divide-conquer"},
                {"skill": "System Design", "platform": "YouTube", "title": "System Design – Gaurav Sen", "link": "https://youtube.com/watch?v=xpDnVSmNFX0"},
            ],
            "companies": [
                {"title": "Razorpay Careers", "snippet": "Fintech leader hiring engineers.", "link": "https://razorpay.com/jobs"},
                {"title": "Zepto Engineering", "snippet": "Quick commerce. Aggressive 2025 hiring.", "link": "https://zepto.com/careers"},
            ],
            "eligibility": {
                "education_year": 2,
                "readiness_tier": "fresher",
                "eligible_for": ["Virtual internships", "Open source programs"],
                "not_eligible_for": ["Full-time jobs"],
                "notes": ["Focus: build projects, get certifications"],
            },
            "summary": {"internships": 3, "jobs": 1, "courses": 2, "companies": 2},
        }
        session["search_results"] = mock
        return mock

    try:
        profile = Profile(**session["profile"])
        results = search_all(profile)

        # Add summary counts
        results["summary"] = {
            "internships": len(results.get("internships", [])),
            "jobs": len(results.get("jobs", [])),
            "courses": len(results.get("courses", [])),
            "companies": len(results.get("companies", [])),
        }

        session["search_results"] = results
        return results

    except Exception as e:
        return {"error": str(e), "internships": [], "jobs": [], "courses": [], "companies": [], "summary": {}}


@app.get("/results/{session_id}")
def get_results(session_id: str):
    """Retrieve all results for a session."""
    if session_id not in sessions:
        raise HTTPException(status_code=404, detail="Session not found.")
    session = sessions[session_id]
    results = session.get("search_results", {})
    results["analysis"] = session.get("analysis", {})
    return results


@app.get("/")
def root():
    return {"name": "CubeSearch AI API", "version": "1.0", "docs": "/docs"}
