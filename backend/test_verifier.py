
from agents.planner import PlannerAgent
from agents.researcher import ResearcherAgent
from agents.writer import WriterAgent
from agents.verifier import VerifierAgent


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


# Agent 4: Verifier
verifier = VerifierAgent()

verification_result = verifier.verify_report(
    task=plan_result["task"],
    plan=plan_result,
    research=research_result,
    report=writer_result
)


# Display verification results
print("\n===== MISSION CONTROL: VERIFIER AGENT =====\n")

print("Agent:", verification_result["agent"])
print("Task:", verification_result["task"])

print("\nOverall Assessment:")
print(verification_result["overall_assessment"])

print("\nQuality Score:")
print(f'{verification_result["quality_score"]}/100')

print("\nVerification Checks:")
for check in verification_result["checks"]:
    print("-", check["check"])
    print("  Status:", check["status"])
    print("  Explanation:", check["explanation"])

print("\nUnsupported Claims:")
for item in verification_result["unsupported_claims"]:
    print("-", item)

print("\nMissing Elements:")
for item in verification_result["missing_elements"]:
    print("-", item)

print("\nRecommendations:")
for item in verification_result["recommendations"]:
    print("-", item)

print("\nReady for Final Report:")
print(verification_result["ready_for_final"])
