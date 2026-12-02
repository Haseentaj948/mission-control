
from agents.planner import PlannerAgent

planner = PlannerAgent()

result = planner.create_plan(
    "Create a business plan for an AI education startup"
)

print("\n===== MISSION CONTROL: PLANNER AGENT =====\n")

print("Agent:", result["agent"])
print("Task:", result["task"])
print("Objective:", result["objective"])
print("Total Steps:", result["total_steps"])

print("\nGenerated Plan:\n")

for step in result["plan"]:
    print(f'{step["step_number"]}. {step["description"]}')
    print("   Status:", step["status"])
