import json
from groq import Groq
from rich.console import Console
from rich.markdown import Markdown
from rich.panel import Panel

import config
from profile import Profile
from prompts import INTAKE_SYSTEM_PROMPT, EXTRACTION_PROMPT

console = Console()
client = Groq(api_key=config.GROQ_API_KEY)


def _chat(messages: list[dict], temperature: float = config.INTAKE_TEMPERATURE) -> str:
    response = client.chat.completions.create(
        model=config.GROQ_MODEL,
        messages=messages,
        temperature=temperature,
    )
    return response.choices[0].message.content


def _extract_profile(conversation: list[dict]) -> Profile:
    """Extract structured profile from conversation transcript."""
    # Build a readable transcript
    transcript_parts = []
    for msg in conversation:
        role = "Counselor" if msg["role"] == "assistant" else "User"
        transcript_parts.append(f"{role}: {msg['content']}")
    transcript = "\n\n".join(transcript_parts)

    extraction_messages = [
        {"role": "system", "content": EXTRACTION_PROMPT},
        {"role": "user", "content": f"Extract the profile from this conversation:\n\n{transcript}"}
    ]

    raw = _chat(extraction_messages, temperature=0.0)

    # Strip any accidental markdown fences
    raw = raw.strip()
    if raw.startswith("```"):
        raw = raw.split("```")[1]
        if raw.startswith("json"):
            raw = raw[4:]
    raw = raw.strip()

    try:
        data = json.loads(raw)
        return Profile(**data)
    except Exception as e:
        console.print(f"[yellow]Warning: extraction parse error ({e}). Using partial profile.[/yellow]")
        return Profile()


def _multiline_input() -> str:
    """
    Collect input from the user. Submits on a blank line (Enter twice).
    Works for short replies and pasted multi-line text equally.
    """
    lines = []
    while True:
        try:
            line = input()
        except KeyboardInterrupt:
            raise KeyboardInterrupt
        if line == "" and lines:  # blank line after content = done
            break
        lines.append(line)
    return "\n".join(lines).strip()


def run_intake() -> Profile:
    """
    Run the conversational intake phase.
    Returns a populated Profile once [INTAKE_COMPLETE] is detected.
    """
    console.print(Panel(
        "[bold cyan]Career Advisor — Intake Phase[/bold cyan]\n"
        "[dim]I'll ask you a few questions to understand your background.\n"
        "Answer as naturally as you'd talk to someone — no need to be formal.\n"
        "[dim]Press Enter twice to send any message (short or long).\n"
        "Paste freely — it all works the same way.[/dim]",
        border_style="cyan"
    ))

    messages = [{"role": "system", "content": INTAKE_SYSTEM_PROMPT}]
    conversation_history = []  # excludes system prompt, for extraction later

    # Kick off with a greeting from the assistant
    opening = _chat(messages)
    # Remove [INTAKE_COMPLETE] if model fires it early
    opening_clean = opening.replace("[INTAKE_COMPLETE]", "").strip()

    console.print(f"\n[bold green]Advisor:[/bold green] {opening_clean}\n")
    messages.append({"role": "assistant", "content": opening_clean})
    conversation_history.append({"role": "assistant", "content": opening_clean})

    while True:
        try:
            console.print("[bold yellow]You:[/bold yellow] ", end="")
            user_input = _multiline_input()
        except KeyboardInterrupt:
            console.print("\n[dim]Interrupted. Saving partial profile...[/dim]")
            break

        if not user_input:
            continue

        messages.append({"role": "user", "content": user_input})
        conversation_history.append({"role": "user", "content": user_input})

        response = _chat(messages)

        # Check for completion signal
        intake_done = "[INTAKE_COMPLETE]" in response
        response_clean = response.replace("[INTAKE_COMPLETE]", "").strip()

        messages.append({"role": "assistant", "content": response_clean})
        conversation_history.append({"role": "assistant", "content": response_clean})

        console.print(f"\n[bold green]Advisor:[/bold green] {response_clean}\n")

        if intake_done:
            console.print("[dim cyan]— Intake complete. Extracting your profile... —[/dim cyan]\n")
            break

    # Extract profile from full conversation
    with console.status("[cyan]Building your profile...[/cyan]"):
        profile = _extract_profile(conversation_history)

    # Show what was captured
    console.print(Panel(
        profile.to_summary(),
        title="[bold]Profile Captured[/bold]",
        border_style="green"
    ))

    if not profile.is_ready_for_analysis():
        console.print("[yellow]⚠ Some key fields are missing. The analysis may be less precise.[/yellow]")

    return profile
