
from agents.planner import PlannerAgent
from agents.researcher import ResearcherAgent
from agents.writer import WriterAgent
from agents.verifier import VerifierAgent


class MissionCancelled(Exception):
    """Raised when a mission is cancelled between agent stages."""


class MissionControlCoordinator:

    def __init__(self):
        self.planner = PlannerAgent()
        self.researcher = ResearcherAgent()
        self.writer = WriterAgent()
        self.verifier = VerifierAgent()

        self.name = "Mission Control Coordinator"

    def execute_task(
        self,
        task: str,
        progress_callback=None,
        cancellation_check=None
    ):

        if not task or not task.strip():
            raise ValueError("Task description cannot be empty.")

        completed_agents = []

        def check_cancellation():
            if cancellation_check and cancellation_check():
                raise MissionCancelled(
                    "Mission was cancelled by the user."
                )

        def report_progress(current_agent):
            check_cancellation()

            if progress_callback:
                progress_callback({
                    "current_agent": current_agent,
                    "completed_agents": completed_agents.copy(),
                    "total_agents": 4,
                    "progress_percent": len(completed_agents) * 25
                })

        print("\n===== MISSION CONTROL STARTED =====")

        # STEP 1: Planner
        report_progress("Planner Agent")
        print("\n[1/4] Planner Agent is working...")

        plan_result = self.planner.create_plan(task)

        check_cancellation()
        completed_agents.append("Planner Agent")
        print("Planner Agent completed.")

        # STEP 2: Researcher
        report_progress("Researcher Agent")
        print("\n[2/4] Researcher Agent is working...")

        research_result = self.researcher.conduct_research(
            task=task,
            plan=plan_result["plan"]
        )

        check_cancellation()
        completed_agents.append("Researcher Agent")
        print("Researcher Agent completed.")

        # STEP 3: Writer
        report_progress("Writer Agent")
        print("\n[3/4] Writer Agent is working...")

        writer_result = self.writer.create_report(
            task=task,
            plan=plan_result,
            research=research_result
        )

        check_cancellation()
        completed_agents.append("Writer Agent")
        print("Writer Agent completed.")

        # STEP 4: Verifier
        report_progress("Verifier Agent")
        print("\n[4/4] Verifier Agent is working...")

        verification_result = self.verifier.verify_report(
            task=task,
            plan=plan_result,
            research=research_result,
            report=writer_result
        )

        check_cancellation()
        completed_agents.append("Verifier Agent")
        print("Verifier Agent completed.")

        if progress_callback:
            progress_callback({
                "current_agent": "Completed",
                "completed_agents": completed_agents.copy(),
                "total_agents": 4,
                "progress_percent": 100
            })

        print("\n===== MISSION CONTROL COMPLETED =====")

        return {
            "coordinator": self.name,
            "task": task,
            "status": "completed",
            "planner": plan_result,
            "researcher": research_result,
            "writer": writer_result,
            "verifier": verification_result,
            "final_report": writer_result["report"]
        }


coordinator = MissionControlCoordinator()
