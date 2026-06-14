import os
from dotenv import load_dotenv

load_dotenv()

GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")
SERPER_API_KEY = os.getenv("SERPER_API_KEY", "")

GROQ_MODEL = "llama-3.3-70b-versatile"

INTAKE_TEMPERATURE = 0.7     # conversational, slightly warm
ANALYSIS_TEMPERATURE = 0.4   # more focused for critical review
AGENT_TEMPERATURE = 0.3      # deterministic for tool orchestration

MAX_SEARCH_RESULTS = 6
