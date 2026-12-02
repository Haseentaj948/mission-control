
from agents.planner import PlannerAgent
from agents.researcher import ResearcherAgent
from agents.writer import WriterAgent

# Agent 1: Planner
planner = PlannerAgent()

plan_result = planner.create_plan(
    "Create a business plan for an AI education startup"
)

# Agent 2: Researcher
researcher = ResearcherAgent()

research_result = researcher.conduct_research(
    task=plan_result["task"],
    plan=plan_result["plan"]
)

# Agent 3: Writer
writer = WriterAgent()

writer_result = writer.create_report(
    task=plan_result["task"],
    plan=plan_result,
    research=research_result
)

print("\n===== MISSION CONTROL: WRITER AGENT =====\n")

print("Agent:", writer_result["agent"])
print("Task:", writer_result["task"])
print("Status:", writer_result["status"])

print("\n===== GENERATED REPORT =====\n")

print(writer_result["report"])
