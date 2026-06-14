from pydantic import BaseModel, Field
from typing import Optional
import json


class Profile(BaseModel):
    # --- Personal ---
    name: Optional[str] = None
    age: Optional[int] = None
    location: Optional[str] = None

    # --- Education ---
    education_level: Optional[str] = None       # e.g. "B.Tech 2nd year", "12th pass", "MBA"
    institution: Optional[str] = None
    field_of_study: Optional[str] = None        # e.g. "Computer Science", "Mechanical Engg"
    graduation_year: Optional[int] = None

    # --- Experience ---
    experiences: list[str] = Field(default_factory=list)     # internships, jobs, freelance
    projects: list[str] = Field(default_factory=list)        # personal/academic projects
    certifications: list[str] = Field(default_factory=list)

    # --- Skills ---
    technical_skills: list[str] = Field(default_factory=list)
    soft_skills: list[str] = Field(default_factory=list)

    # --- Interests & Goals ---
    interests: list[str] = Field(default_factory=list)       # domains they care about
    target_role: Optional[str] = None                        # what they want to do
    target_companies: list[str] = Field(default_factory=list)  # companies they have in mind (if any)
    short_term_goal: Optional[str] = None                    # e.g. "land an internship in 3 months"
    long_term_goal: Optional[str] = None

    # --- Self Assessment ---
    self_strengths: list[str] = Field(default_factory=list)
    self_weaknesses: list[str] = Field(default_factory=list)

    # --- Derived (filled by agent after analysis) ---
    readiness_tier: Optional[str] = None        # "fresher" | "junior" | "mid"
    critical_gaps: list[str] = Field(default_factory=list)
    agent_strengths: list[str] = Field(default_factory=list)
    agent_weaknesses: list[str] = Field(default_factory=list)

    def to_summary(self) -> str:
        """Human-readable summary for injecting into prompts."""
        lines = []
        if self.name:
            lines.append(f"Name: {self.name}")
        if self.age:
            lines.append(f"Age: {self.age}")
        if self.location:
            lines.append(f"Location: {self.location}")
        if self.education_level:
            lines.append(f"Education: {self.education_level} in {self.field_of_study or 'N/A'} at {self.institution or 'N/A'}")
        if self.graduation_year:
            lines.append(f"Expected Graduation: {self.graduation_year}")
        if self.experiences:
            lines.append(f"Experiences: {', '.join(self.experiences)}")
        if self.projects:
            lines.append(f"Projects: {', '.join(self.projects)}")
        if self.certifications:
            lines.append(f"Certifications: {', '.join(self.certifications)}")
        if self.technical_skills:
            lines.append(f"Technical Skills: {', '.join(self.technical_skills)}")
        if self.soft_skills:
            lines.append(f"Soft Skills: {', '.join(self.soft_skills)}")
        if self.interests:
            lines.append(f"Interests: {', '.join(self.interests)}")
        if self.target_role:
            lines.append(f"Target Role: {self.target_role}")
        if self.short_term_goal:
            lines.append(f"Short-term Goal: {self.short_term_goal}")
        if self.long_term_goal:
            lines.append(f"Long-term Goal: {self.long_term_goal}")
        if self.self_strengths:
            lines.append(f"Self-reported Strengths: {', '.join(self.self_strengths)}")
        if self.self_weaknesses:
            lines.append(f"Self-reported Weaknesses: {', '.join(self.self_weaknesses)}")
        return "\n".join(lines)

    def save(self, path: str = "profile.json"):
        with open(path, "w") as f:
            f.write(self.model_dump_json(indent=2))

    @classmethod
    def load(cls, path: str = "profile.json") -> "Profile":
        with open(path) as f:
            return cls(**json.load(f))

    def is_ready_for_analysis(self) -> bool:
        """Minimum viable profile check before handing off to agent."""
        return all([
            self.name,
            self.education_level,
            self.field_of_study,
            self.interests or self.target_role,
            self.technical_skills,
        ])
