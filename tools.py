import requests
import re
import config
from rich.console import Console

console = Console()

SERPER_URL = "https://google.serper.dev/search"


def _serper_search(query: str, num: int = config.MAX_SEARCH_RESULTS) -> list[dict]:
    """Raw Serper search. Returns list of {title, link, snippet}."""
    try:
        resp = requests.post(
            SERPER_URL,
            headers={
                "X-API-KEY": config.SERPER_API_KEY,
                "Content-Type": "application/json",
            },
            json={"q": query, "num": num},
            timeout=10,
        )
        resp.raise_for_status()
        data = resp.json()
        results = []
        for item in data.get("organic", []):
            results.append({
                "title": item.get("title", ""),
                "link": item.get("link", ""),
                "snippet": item.get("snippet", ""),
            })
        return results
    except Exception as e:
        console.print(f"[red]Search error for '{query}': {e}[/red]")
        return []


def _is_direct_listing(link: str) -> bool:
    """Check if a link looks like a direct job/internship listing (not a list page)."""
    direct_patterns = [
        r"linkedin\.com/jobs/view/",
        r"internshala\.com/internship/detail/",
        r"unstop\.com/competitions/",
        r"unstop\.com/jobs/",
        r"naukri\.com/job-listings-",
        r"indeed\.com/viewjob",
        r"wellfound\.com/jobs/",
        r"hirist\.tech/j/",
    ]
    return any(re.search(p, link) for p in direct_patterns)


def get_education_year(education_level: str) -> int:
    """
    Parse education_level string into a year number (1–4+).
    e.g. "B.Tech 1st year" → 1, "B.Tech final year" → 4, "12th pass" → 0
    """
    if not education_level:
        return 2
    edu = education_level.lower()
    if "12th" in edu or "high school" in edu or "pre" in edu:
        return 0
    if "1st" in edu or "first" in edu or "1 year" in edu:
        return 1
    if "2nd" in edu or "second" in edu or "2 year" in edu:
        return 2
    if "3rd" in edu or "third" in edu or "3 year" in edu:
        return 3
    if "final" in edu or "4th" in edu or "fourth" in edu or "last" in edu:
        return 4
    if "postgrad" in edu or "mtech" in edu or "mba" in edu or "ms " in edu:
        return 5
    return 2  # default: assume 2nd year


def get_eligibility_context(profile) -> dict:
    """
    Returns a dict describing what the candidate IS and IS NOT eligible for,
    based on education year, tier, and experience. Used to constrain searches
    and guide the LLM's final report.
    """
    year = get_education_year(profile.education_level or "")
    tier = profile.readiness_tier or "fresher"
    has_experience = bool(profile.experiences)
    has_projects = bool(profile.projects)

    eligible_for = []
    not_eligible_for = []
    notes = []

    # Internships
    if year <= 2:
        eligible_for.append("beginner/virtual internships (Internshala, Unstop, Forage)")
        eligible_for.append("open-source contribution programs (GSSoC, KWOC, Hacktoberfest)")
        eligible_for.append("online certifications and beginner courses")
        not_eligible_for.append("full-time jobs (any level)")
        not_eligible_for.append("paid internships requiring 2+ years experience")
        notes.append("Focus: build projects, get certifications, contribute to open source")
    elif year == 3:
        eligible_for.append("paid internships (Internshala, LinkedIn, company career pages)")
        eligible_for.append("summer internship programs at product companies")
        eligible_for.append("stipended research internships (IITs, IIITs)")
        eligible_for.append("open-source programs")
        not_eligible_for.append("full-time jobs (most companies require degree completion)")
        notes.append("Focus: get a stipended internship, build portfolio, competitive coding")
    elif year >= 4:
        eligible_for.append("full-time fresher jobs")
        eligible_for.append("campus placements")
        eligible_for.append("off-campus fresher applications (Naukri, LinkedIn, AngelList)")
        eligible_for.append("internships with PPO (pre-placement offer) potential")
        notes.append("Focus: campus + off-campus applications, interview prep")

    if tier == "junior" and has_experience:
        eligible_for.append("junior/associate level roles")

    if tier == "mid":
        eligible_for.append("mid-level roles with 2–4 years experience bracket")

    if not has_projects and year <= 2:
        notes.append("WARNING: No projects yet — ineligible for most internships, focus on building first")

    return {
        "education_year": year,
        "readiness_tier": tier,
        "eligible_for": eligible_for,
        "not_eligible_for": not_eligible_for,
        "notes": notes,
    }


def search_companies(field: str, interests: list[str], location: str = "India") -> list[dict]:
    """Find major companies in a given field with multiple targeted queries."""
    results = []
    queries = [
        f'top {field} companies {location} hiring 2025 "careers" OR "jobs"',
        f'best {interests[0] if interests else field} startups {location} 2025',
    ]
    seen = set()
    for query in queries:
        for r in _serper_search(query, num=5):
            if r["link"] not in seen:
                seen.add(r["link"])
                results.append({"source": "companies", **r})
    return results[:8]


def search_jobs(role: str, skills: list[str], level: str, location: str = "India") -> list[dict]:
    """Search for actual job listings with role + skill specificity."""
    skill_str = " ".join(skills[:2]) if skills else ""
    results = []
    queries = [
        f'"{role}" {skill_str} {level} jobs {location} site:linkedin.com/jobs',
        f'"{role}" fresher jobs {location} site:naukri.com 2025',
        f'{role} {skill_str} entry level {location} site:wellfound.com OR site:instahyre.com',
    ]
    seen = set()
    for query in queries:
        for r in _serper_search(query, num=4):
            if r["link"] not in seen:
                seen.add(r["link"])
                results.append({"source": "jobs", "direct_listing": _is_direct_listing(r["link"]), **r})
    return results[:10]


def search_internships(field: str, role: str, skills: list[str], year: int, location: str = "India") -> list[dict]:
    """Search internships with queries tuned to education year."""
    results = []
    skill_str = " ".join(skills[:2]) if skills else ""
    seen = set()

    if year <= 2:
        # Virtual, beginner-friendly, open-source
        queries = [
            f'{field} virtual internship beginners site:internshala.com',
            f'{field} internship 1st 2nd year students site:unstop.com OR site:internshala.com',
            f'open source program {field} students 2025 GSSoC OR Hacktoberfest OR KWOC',
            f'{field} free virtual internship certificate 2025',
        ]
    elif year == 3:
        queries = [
            f'"{role}" internship {location} stipend site:internshala.com 2025',
            f'{field} {skill_str} summer internship {location} site:linkedin.com/jobs 2025',
            f'{field} internship {location} site:unstop.com 2025',
            f'research internship {field} IIT OR IIIT OR NIT 2025',
        ]
    else:
        queries = [
            f'"{role}" internship PPO {location} site:linkedin.com/jobs 2025',
            f'{field} {skill_str} internship fresher {location} site:naukri.com 2025',
            f'{field} internship with pre-placement offer {location} 2025',
        ]

    for query in queries:
        for r in _serper_search(query, num=4):
            if r["link"] not in seen:
                seen.add(r["link"])
                results.append({"source": "internships", "direct_listing": _is_direct_listing(r["link"]), **r})
    return results[:10]


def search_courses(skill_gaps: list[str], education_year: int) -> list[dict]:
    """
    Search for actual course pages (not articles about courses).
    Targets platform-specific URLs for direct links.
    """
    results = []
    seen = set()
    level = "beginner" if education_year <= 2 else "intermediate"

    # Platform-specific queries per skill — gives actual course pages
    platforms = [
        ("site:coursera.org/learn", "Coursera"),
        ("site:nptel.ac.in", "NPTEL"),
        ("site:freecodecamp.org", "freeCodeCamp"),
        ("site:youtube.com", "YouTube"),
    ]

    for skill in skill_gaps[:4]:  # top 4 gaps
        for site_query, platform in platforms[:2]:  # 2 platforms per skill
            query = f'{skill} {level} course {site_query}'
            found = _serper_search(query, num=2)
            for r in found:
                if r["link"] not in seen and any(
                    p in r["link"] for p in ["coursera.org/learn/", "nptel.ac.in/courses/", "freecodecamp.org/learn"]
                ):
                    seen.add(r["link"])
                    results.append({"source": "courses", "skill": skill, "platform": platform, **r})

        # YouTube fallback — search for specific playlist/tutorial
        yt_query = f'{skill} {level} tutorial full course site:youtube.com 2024 OR 2025'
        for r in _serper_search(yt_query, num=2):
            if r["link"] not in seen and "youtube.com/watch" in r["link"] or "youtube.com/playlist" in r["link"]:
                seen.add(r["link"])
                results.append({"source": "courses", "skill": skill, "platform": "YouTube", **r})

    return results


def search_all(profile) -> dict:
    """
    Run all searches using the full profile.
    Eligibility context drives query tuning and is returned alongside results.
    """
    field = profile.field_of_study or (profile.interests[0] if profile.interests else "technology")
    target_role = profile.target_role or f"{field} developer"
    skills = profile.technical_skills or []
    gaps = profile.critical_gaps or profile.self_weaknesses or []
    location = profile.location or "India"
    interests = profile.interests or []

    eligibility = get_eligibility_context(profile)
    year = eligibility["education_year"]

    console.print(f"[dim]  → Education year detected: Year {year} | Tier: {eligibility['readiness_tier']}[/dim]")
    console.print("[dim]  → Searching companies...[/dim]")
    companies = search_companies(field, interests, location)

    if year <= 2:
        console.print("[dim]  → Year 1/2 detected — skipping full-time jobs, focusing on internships[/dim]")
        jobs = []
    else:
        console.print("[dim]  → Searching job postings...[/dim]")
        jobs = search_jobs(target_role, skills, eligibility["readiness_tier"], location)

    console.print("[dim]  → Searching internships...[/dim]")
    internships = search_internships(field, target_role, skills, year, location)

    console.print("[dim]  → Searching courses for your skill gaps...[/dim]")
    courses = search_courses(gaps, year)

    counts = {
        "companies": len(companies),
        "jobs": len(jobs),
        "internships": len(internships),
        "courses": len(courses),
    }
    console.print(
        f"\n[green]Found:[/green] {counts['companies']} companies, {counts['jobs']} jobs, "
        f"{counts['internships']} internships, {counts['courses']} courses\n"
    )

    return {
        "companies": companies,
        "jobs": jobs,
        "internships": internships,
        "courses": courses,
        "eligibility": eligibility,
    }


def format_results_for_prompt(results: dict) -> str:
    """Format search results into a clear string for LLM context, including eligibility."""
    sections = []

    eligibility = results.get("eligibility", {})
    if eligibility:
        lines = ["### ELIGIBILITY CONSTRAINTS (MUST RESPECT THESE)"]
        lines.append(f"Education Year: {eligibility.get('education_year', 'unknown')}")
        lines.append(f"Readiness Tier: {eligibility.get('readiness_tier', 'unknown')}")
        lines.append("Eligible for: " + ", ".join(eligibility.get("eligible_for", [])))
        lines.append("NOT eligible for: " + ", ".join(eligibility.get("not_eligible_for", [])))
        for note in eligibility.get("notes", []):
            lines.append(f"NOTE: {note}")
        sections.append("\n".join(lines))

    def fmt(title, items, fields):
        lines = [f"\n### {title}"]
        if not items:
            lines.append("(none found)")
            return "\n".join(lines)
        for i, item in enumerate(items, 1):
            parts = []
            for k in fields:
                if item.get(k):
                    val = item[k]
                    if k == "direct_listing":
                        val = "✓ DIRECT LISTING" if val else "listing page"
                    parts.append(f"[{k}] {val}")
            lines.append(f"{i}. " + " | ".join(parts))
        return "\n".join(lines)

    sections.append(fmt("COMPANIES", results["companies"], ["title", "snippet", "link"]))
    sections.append(fmt("JOB POSTINGS", results["jobs"], ["title", "snippet", "link", "direct_listing"]))
    sections.append(fmt("INTERNSHIPS", results["internships"], ["title", "snippet", "link", "direct_listing"]))
    sections.append(fmt("COURSES", results["courses"], ["skill", "platform", "title", "link"]))

    return "\n".join(sections)
