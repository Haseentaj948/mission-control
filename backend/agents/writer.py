
from typing import Dict

from services.ai_service import ai_service


class WriterAgent:
    """
    Writer Agent:
    Converts the planner's execution plan and
    researcher's findings into a professional report.
    """

    def __init__(self):
        self.name = "Writer Agent"

    def create_report(
        self,
        task: str,
        plan: Dict,
        research: Dict
    ) -> Dict:

        if not task or not task.strip():
            raise ValueError("Task description cannot be empty.")

        if not plan or not research:
            raise ValueError(
                "Planner and Researcher results are required."
            )

        prompt = f"""
You are the Writer Agent of Mission Control.

Create a professional, clear and well-organized report.

USER TASK:
{task}

PLANNER'S EXECUTION PLAN:
{plan}

RESEARCHER'S FINDINGS:
{research}

REPORT REQUIREMENTS:
1. Create a suitable report title.
2. Write an executive summary.
3. Explain the main findings.
4. Organize the recommendations into clear sections.
5. Include assumptions and information gaps.
6. Clearly identify claims requiring verification.
7. Do not invent statistics, citations or sources.
8. Distinguish recommendations from established facts.
9. Use professional and understandable language.

Return the complete report in Markdown format.

Do not return JSON.
"""

        response = ai_service.generate_response(prompt)

        if not response or not response.strip():
            raise ValueError("Writer generated an empty report.")

        return {
            "agent": self.name,
            "task": task,
            "report_title": "Mission Control - Generated Report",
            "report": response.strip(),
            "status": "completed"
        }
