"""Candidate information MCP tools backed by the centralized knowledge base."""

from __future__ import annotations

from typing import Any, Dict, Optional

from mcp.server.fastmcp import FastMCP

from mcp_server.services.knowledge_service import (
    KnowledgeBaseError,
    KnowledgeService,
)


def _ok(source: str, data: Any) -> Dict[str, Any]:
    return {"ok": True, "source": source, "data": data}


def _err(source: str, message: str) -> Dict[str, Any]:
    return {"ok": False, "source": source, "error": message}


def register_candidate_tools(mcp: FastMCP, knowledge: KnowledgeService) -> None:
    """Register all 7 candidate knowledge tools on the FastMCP server."""

    @mcp.tool(
        name="get_profile",
        description=(
            "Retrieve candidate profile information including name, headline, "
            "degree, college, career interests, summary, and public links."
        ),
    )
    def get_profile() -> Dict[str, Any]:
        try:
            data = knowledge.load_section("profile")
            return _ok("knowledge/profile.json", data)
        except KnowledgeBaseError as exc:
            return _err("knowledge/profile.json", str(exc))

    @mcp.tool(
        name="get_education",
        description=(
            "Retrieve candidate academic background, degree, institution, "
            "academic period, and current status. Never fabricates missing CGPA."
        ),
    )
    def get_education() -> Dict[str, Any]:
        try:
            data = knowledge.load_section("education")
            return _ok("knowledge/education.json", data)
        except KnowledgeBaseError as exc:
            return _err("knowledge/education.json", str(exc))

    @mcp.tool(
        name="get_skills",
        description=(
            "Retrieve candidate technical skills organized by category. "
            "Optionally filter by a specific category such as 'programming', "
            "'frontend', 'backend', 'cloud_and_devops', 'database', 'ai', or 'hardware_and_iot'."
        ),
    )
    def get_skills(category: Optional[str] = None) -> Dict[str, Any]:
        try:
            data = knowledge.load_section("skills")
            categories: Dict[str, Any] = data.get("categories", {})

            if category is not None and category.strip():
                key = category.strip().lower().replace(" ", "_").replace("-", "_")
                # Allow friendly aliases
                aliases = {
                    "cloud": "cloud_and_devops",
                    "devops": "cloud_and_devops",
                    "databases": "database",
                    "db": "database",
                    "genai": "ai",
                    "iot": "hardware_and_iot",
                    "hardware": "hardware_and_iot",
                }
                resolved = aliases.get(key, key)
                if resolved not in categories:
                    return _err(
                        "knowledge/skills.json",
                        f"Unknown skill category '{category}'. Available categories: {', '.join(sorted(categories.keys()))}.",
                    )
                return _ok(
                    "knowledge/skills.json",
                    {
                        "data_status": data.get("data_status"),
                        "category": resolved,
                        "skills": categories[resolved],
                    },
                )

            return _ok("knowledge/skills.json", data)
        except KnowledgeBaseError as exc:
            return _err("knowledge/skills.json", str(exc))

    @mcp.tool(
        name="get_projects",
        description=(
            "Retrieve documented software and hardware projects including "
            "technologies, status (completed, in_development, planned, verification_needed), "
            "and available live URLs."
        ),
    )
    def get_projects(status: Optional[str] = None) -> Dict[str, Any]:
        try:
            data = knowledge.load_section("projects")
            projects = list(data.get("projects", []))

            if status is not None and status.strip():
                target = status.strip().lower()
                valid = {"in_development", "completed", "planned", "verification_needed"}
                if target not in valid:
                    return _err(
                        "knowledge/projects.json",
                        f"Invalid status filter '{status}'. Valid values: {', '.join(sorted(valid))}.",
                    )
                if target == "planned":
                    projects = list(data.get("planned_projects", []))
                else:
                    projects = [
                        p for p in projects if str(p.get("status", "")).lower() == target
                    ]

                return _ok(
                    "knowledge/projects.json",
                    {
                        "data_status": data.get("data_status"),
                        "filter_status": target,
                        "count": len(projects),
                        "projects": projects,
                    },
                )

            return _ok("knowledge/projects.json", data)
        except KnowledgeBaseError as exc:
            return _err("knowledge/projects.json", str(exc))

    @mcp.tool(
        name="get_experience",
        description=(
            "Retrieve candidate internships, campus leadership roles, "
            "and entrepreneurship experience. Missing responsibilities/dates are not fabricated."
        ),
    )
    def get_experience() -> Dict[str, Any]:
        try:
            data = knowledge.load_section("experience")
            return _ok("knowledge/experience.json", data)
        except KnowledgeBaseError as exc:
            return _err("knowledge/experience.json", str(exc))

    @mcp.tool(
        name="get_achievements",
        description=(
            "Retrieve candidate awards, hackathon participations, "
            "paper presentations, project expos, and ideathon records."
        ),
    )
    def get_achievements() -> Dict[str, Any]:
        try:
            data = knowledge.load_section("achievements")
            return _ok("knowledge/achievements.json", data)
        except KnowledgeBaseError as exc:
            return _err("knowledge/achievements.json", str(exc))

    @mcp.tool(
        name="search_knowledge",
        description=(
            "Search the centralized candidate knowledge base using keywords "
            "(e.g., 'Python', 'FastAPI', 'SAIL', 'LoRa', 'SEMS', 'AWS')."
        ),
    )
    def search_knowledge(query: str, max_results: int = 10) -> Dict[str, Any]:
        cleaned = query.strip()
        if not cleaned:
            return _err("knowledge/*", "Query cannot be empty.")
        if len(cleaned) > 200:
            return _err("knowledge/*", "Query must be 200 characters or fewer.")

        bounded = max(1, min(int(max_results), 30))
        results = knowledge.search(cleaned, max_results=bounded)
        return _ok(
            "knowledge/*",
            {
                "query": cleaned,
                "count": len(results),
                "results": results,
            },
        )
