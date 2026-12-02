
from agents.planner import PlannerAgent
from agents.researcher import ResearcherAgent

# First, create a plan
planner = PlannerAgent()

plan_result = planner.create_plan(
    "Create a business plan for an AI education startup"
)

# Next, send the plan to the Researcher Agent
researcher = ResearcherAgent()

research_result = researcher.conduct_research(
    task=plan_result["task"],
    plan=plan_result["plan"]
)

print("\n===== MISSION CONTROL: RESEARCHER AGENT =====\n")

print("Agent:", research_result["agent"])
print("Task:", research_result["task"])

print("\nResearch Summary:\n")
print(research_result["research_summary"])

print("\nKey Findings:\n")
for finding in research_result["findings"]:
    print("-", finding)

print("\nAssumptions:\n")
for item in research_result["assumptions"]:
    print("-", item)

print("\nInformation Gaps:\n")
for item in research_result["information_gaps"]:
    print("-", item)

print("\nVerification Needed:\n")
for item in research_result["verification_needed"]:
    print("-", item)
