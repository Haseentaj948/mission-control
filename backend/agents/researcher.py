
import json
from typing import Dict

from services.ai_service import ai_service


class ResearcherAgent:
    """
    Researcher Agent:
    Analyzes supplied information and produces
    structured research findings using Gemini.
    """

    def __init__(self):
        self.name = "Researcher Agent"

    def conduct_research(
        self,
        task: str,
        plan: list,
        source_material: str = ""
    ) -> Dict:

        if not task or not task.strip():
            raise ValueError("Task description cannot be empty.")

        if not isinstance(plan, list) or not plan:
            raise ValueError("A valid execution plan is required.")

        plan_text = "\n".join(
            f'{step["step_number"]}. {step["description"]}'
            for step in plan
        )

        research_input = source_material.strip() or (
            "No external source material was supplied. "
            "Use general knowledge to suggest research areas, "
            "but clearly label assumptions and information "
            "that needs independent verification."
        )

        prompt = f"""
You are the Researcher Agent of Mission Control.

Analyze the task and execution plan.

TASK:
{task}

EXECUTION PLAN:
{plan_text}

AVAILABLE SOURCE MATERIAL:
{research_input}

Your responsibilities:
1. Identify important research areas.
2. Provide useful findings.
3. Identify assumptions.
4. Highlight information that needs verification.
5. Identify missing information.

Return ONLY valid JSON in this format:

{{
    "research_summary": "Short research summary",
    "findings": [
        "Finding one",
        "Finding two"
    ],
    "assumptions": [
        "Assumption that needs checking"
    ],
    "information_gaps": [
        "Information still needed"
    ],
    "verification_needed": [
        "Claim requiring independent verification"
    ]
}}

Do not invent statistics, sources, or citations.
Return JSON only, without Markdown.
"""

        response = ai_service.generate_response(prompt)

        try:
            result = json.loads(response)

        except json.JSONDecodeError as error:
            raise ValueError(
                "Researcher returned invalid JSON."
            ) from error

        required_fields = [
            "research_summary",
            "findings",
            "assumptions",
            "information_gaps",
            "verification_needed"
        ]

        for field in required_fields:
            if field not in result:
                raise ValueError(
                    f"Researcher response is missing: {field}"
                )

        return {
            "agent": self.name,
            "task": task,
            "research_summary": result["research_summary"],
            "findings": result["findings"],
            "assumptions": result["assumptions"],
            "information_gaps": result["information_gaps"],
            "verification_needed": result["verification_needed"]
        }
