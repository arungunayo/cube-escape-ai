from groq import Groq
from rich.console import Console
from rich.panel import Panel
from rich.markdown import Markdown
from rich.rule import Rule

import config
from profile import Profile
from prompts import ANALYSIS_SYSTEM_PROMPT, FINAL_REPORT_PROMPT
from tools import search_all, format_results_for_prompt

console = Console()
client = Groq(api_key=config.GROQ_API_KEY)


def _chat(system: str, user: str, temperature: float = config.ANALYSIS_TEMPERATURE) -> str:
    response = client.chat.completions.create(
        model=config.GROQ_MODEL,
        messages=[
            {"role": "system", "content": system},
            {"role": "user", "content": user},
        ],
        temperature=temperature,
    )
    return response.choices[0].message.content


def run_analysis(profile: Profile) -> tuple[str, Profile]:
    """
    Phase 2: Critical analysis of the profile.
    Returns the analysis text and an updated profile with derived fields.
    """
    console.print(Rule("[bold cyan]Phase 2: Critical Analysis[/bold cyan]"))
    console.print("[dim]Reviewing your profile...[/dim]\n")

    analysis_user_prompt = f"""
Here is the candidate's profile:

{profile.to_summary()}

Give your critical analysis.
""".strip()

    with console.status("[cyan]Analyzing your profile critically...[/cyan]"):
        analysis = _chat(ANALYSIS_SYSTEM_PROMPT, analysis_user_prompt)

    console.print(Panel(
        Markdown(analysis),
        title="[bold red]Critical Assessment[/bold red]",
        border_style="red",
        padding=(1, 2),
    ))

    # Extract tier and gaps from analysis via a quick structured call
    extraction_prompt = f"""
Given this career analysis:
{analysis}

Extract and return ONLY a JSON object with these keys:
{{
  "readiness_tier": "fresher" | "junior" | "mid",
  "critical_gaps": [list of 3-6 specific skill/experience gaps mentioned],
  "agent_strengths": [list of 2-4 genuine strengths identified],
  "agent_weaknesses": [list of 3-5 specific weaknesses identified]
}}
Return ONLY the JSON. No markdown, no explanation.
"""
    with console.status("[cyan]Structuring analysis...[/cyan]"):
        raw = _chat("You are a JSON extraction engine. Return only valid JSON.", extraction_prompt, temperature=0.0)

    try:
        raw = raw.strip().lstrip("```json").lstrip("```").rstrip("```").strip()
        import json
        parsed = json.loads(raw)
        profile.readiness_tier = parsed.get("readiness_tier")
        profile.critical_gaps = parsed.get("critical_gaps", [])
        profile.agent_strengths = parsed.get("agent_strengths", [])
        profile.agent_weaknesses = parsed.get("agent_weaknesses", [])
    except Exception as e:
        console.print(f"[yellow]Could not parse structured analysis ({e}). Continuing.[/yellow]")

    return analysis, profile


def run_search_phase(profile: Profile) -> dict:
    """Phase 3: Search for companies, jobs, internships, courses."""
    console.print(Rule("[bold cyan]Phase 3: Market Research[/bold cyan]"))
    console.print("[dim]Searching for opportunities relevant to your profile...[/dim]\n")
    return search_all(profile)


def run_final_report(profile: Profile, analysis: str, search_results: dict) -> str:
    """Phase 4: Synthesize everything into the final actionable report."""
    console.print(Rule("[bold cyan]Phase 4: Building Your Roadmap[/bold cyan]"))

    formatted_results = format_results_for_prompt(search_results)

    report_user_prompt = f"""
CANDIDATE PROFILE:
{profile.to_summary()}

CRITICAL ANALYSIS:
{analysis}

SEARCH RESULTS:
{formatted_results}

Write the final career roadmap report now.
""".strip()

    with console.status("[cyan]Generating your personalized roadmap...[/cyan]"):
        report = _chat(FINAL_REPORT_PROMPT, report_user_prompt, temperature=config.AGENT_TEMPERATURE)

    console.print(Panel(
        Markdown(report),
        title="[bold green]Your Career Roadmap[/bold green]",
        border_style="green",
        padding=(1, 2),
    ))

    return report


def run_agent(profile: Profile):
    """
    Full agent pipeline:
    Profile → Analysis → Search → Final Report
    """
    # Phase 2: Critical analysis
    analysis, profile = run_analysis(profile)

    input("\n[Press Enter to continue to market research...]\n")

    # Phase 3: Search
    search_results = run_search_phase(profile)

    input("\n[Press Enter to generate your career roadmap...]\n")

    # Phase 4: Final report
    report = run_final_report(profile, analysis, search_results)

    # Save profile + report
    profile.save("profile.json")
    with open("report.md", "w") as f:
        f.write(report)

    console.print(Rule())
    console.print("[bold green]✓ Profile saved to profile.json[/bold green]")
    console.print("[bold green]✓ Report saved to report.md[/bold green]")

    return profile, report
