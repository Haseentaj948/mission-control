
import json
from typing import Dict

from services.ai_service import ai_service


class PlannerAgent:
    """
    Planner Agent:
    Uses Gemini AI to break a user's task
    into meaningful and actionable steps.
    """

    def __init__(self):
        self.name = "Planner Agent"

    def create_plan(self, task: str) -> Dict:

        if not task or not task.strip():
            raise ValueError("Task description cannot be empty.")

        prompt = f"""
You are the Planner Agent of Mission Control.

Your responsibility is to create a clear and
practical execution plan for the user's task.

USER TASK:
{task}

Return ONLY valid JSON in this structure:

{{
    "objective": "Short explanation of the task objective",
    "steps": [
        {{
            "description": "First actionable step"
        }},
        {{
            "description": "Second actionable step"
        }}
    ]
}}

Rules:
1. Generate 4 to 7 steps.
2. Steps must be specific and actionable.
3. Arrange steps in logical order.
4. Return JSON only.
5. Do not include Markdown formatting.
"""

        response = ai_service.generate_response(prompt)

        try:
            result = json.loads(response)

        except json.JSONDecodeError as error:
            raise ValueError(
                "Planner returned invalid JSON."
            ) from error

        steps = result.get("steps")

        if not isinstance(steps, list) or not steps:
            raise ValueError("Planner returned an empty plan.")

        plan = []

        for index, step in enumerate(steps, start=1):

            if not isinstance(step, dict) or not step.get("description"):
                raise ValueError("Planner returned an invalid step.")

            plan.append({
                "step_number": index,
                "description": step["description"],
                "status": "pending"
            })

        return {
            "agent": self.name,
            "task": task,
            "objective": result.get("objective", ""),
            "total_steps": len(plan),
            "plan": plan
        }
