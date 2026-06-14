import sys
import os
from rich.console import Console
from rich.panel import Panel
from rich.rule import Rule

# Ensure project root is on path
sys.path.insert(0, os.path.dirname(__file__))

import config
from intake import run_intake
from agent import run_agent
from profile import Profile

console = Console()


def check_keys():
    missing = []
    if not config.GROQ_API_KEY:
        missing.append("GROQ_API_KEY")
    if not config.SERPER_API_KEY:
        missing.append("SERPER_API_KEY")
    if missing:
        console.print(f"[bold red]Missing API keys: {', '.join(missing)}[/bold red]")
        console.print("Create a [bold].env[/bold] file in the project directory with:")
        for key in missing:
            console.print(f"  {key}=your_key_here")
        sys.exit(1)


def main():
    console.print(Panel(
        "[bold cyan]Career Advisor AI[/bold cyan]\n"
        "[dim]Powered by Llama 3.3 70B via Groq[/dim]\n\n"
        "This tool will:\n"
        "  1. Learn about your background through conversation\n"
        "  2. Critically assess your profile (honestly)\n"
        "  3. Search for relevant companies, jobs, internships & courses\n"
        "  4. Give you a personalized action plan\n\n"
        "[dim]Press Ctrl+C at any time to exit.[/dim]",
        border_style="cyan",
        padding=(1, 2),
    ))

    check_keys()

    # Check if a saved profile exists
    profile = None
    if os.path.exists("profile.json"):
        console.print("\n[yellow]Found an existing profile (profile.json).[/yellow]")
        choice = console.input("Use it and skip intake? [y/N]: ").strip().lower()
        if choice == "y":
            try:
                profile = Profile.load("profile.json")
                console.print("[green]Profile loaded.[/green]")
            except Exception as e:
                console.print(f"[red]Could not load profile: {e}. Starting fresh.[/red]")
                profile = None

    # Phase 1: Intake (if no profile loaded)
    if profile is None:
        console.print()
        Rule("[bold cyan]Phase 1: Intake[/bold cyan]")
        profile = run_intake()

    # Phase 2–4: Agent pipeline
    console.print()
    run_agent(profile)


if __name__ == "__main__":
    main()
