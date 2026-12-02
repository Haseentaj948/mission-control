
import json
from typing import Dict

from services.ai_service import ai_service


class VerifierAgent:
    """
    Verifier Agent:
    Reviews the generated report for quality,
    consistency, missing information and unsupported claims.
    """

    def __init__(self):
        self.name = "Verifier Agent"

    def verify_report(
        self,
        task: str,
        plan: Dict,
        research: Dict,
        report: Dict
    ) -> Dict:

        if not task or not task.strip():
            raise ValueError("Task description cannot be empty.")

        if not plan or not research or not report:
            raise ValueError(
                "Planner, Researcher and Writer results are required."
            )

        prompt = f"""
You are the Verifier Agent of Mission Control.

Your job is to review the Writer Agent's report.

ORIGINAL USER TASK:
{task}

PLANNER RESULT:
{json.dumps(plan, ensure_ascii=False)}

RESEARCHER RESULT:
{json.dumps(research, ensure_ascii=False)}

WRITER REPORT:
{report.get("report", "")}

Review the report using these checks:

1. Does the report address the original task?
2. Does it cover the important planning steps?
3. Does it represent the research findings correctly?
4. Are assumptions and information gaps acknowledged?
5. Are claims requiring verification clearly identified?
6. Are there contradictions or missing sections?
7. What improvements are needed?

IMPORTANT RULES:
- Do not invent facts or sources.
- Do not claim that you verified facts using the internet.
- Judge only the information supplied to you.
- Treat the quality score as an approximate AI assessment.
- Be specific and constructive.

Return ONLY valid JSON in this structure:

{{
    "overall_assessment": "Short review of the report",
    "quality_score": 85,
    "checks": [
        {{
            "check": "Task relevance",
            "status": "passed",
            "explanation": "Explanation of the result"
        }}
    ],
    "unsupported_claims": [
        "Claims that need supporting evidence"
    ],
    "missing_elements": [
        "Missing information or sections"
    ],
    "recommendations": [
        "Suggested improvement"
    ],
    "ready_for_final": true
}}

Rules:
- quality_score must be between 0 and 100.
- status must be passed, warning or failed.
- ready_for_final must be true or false.
- Return JSON only, without Markdown.
"""

        response = ai_service.generate_response(prompt)

        try:
            result = json.loads(response)

        except json.JSONDecodeError as error:
            raise ValueError(
                "Verifier returned invalid JSON."
            ) from error

        required_fields = [
            "overall_assessment",
            "quality_score",
            "checks",
            "unsupported_claims",
            "missing_elements",
            "recommendations",
            "ready_for_final"
        ]

        for field in required_fields:
            if field not in result:
                raise ValueError(
                    f"Verifier response is missing: {field}"
                )

        if not isinstance(result["quality_score"], (int, float)):
            raise ValueError("Verifier returned an invalid quality score.")

        if not 0 <= result["quality_score"] <= 100:
            raise ValueError("Quality score must be between 0 and 100.")

        if not isinstance(result["ready_for_final"], bool):
            raise ValueError("Invalid ready_for_final value.")

        return {
            "agent": self.name,
            "task": task,
            "overall_assessment": result["overall_assessment"],
            "quality_score": result["quality_score"],
            "checks": result["checks"],
            "unsupported_claims": result["unsupported_claims"],
            "missing_elements": result["missing_elements"],
            "recommendations": result["recommendations"],
            "ready_for_final": result["ready_for_final"]
        }
