
from orchestration.coordinator import coordinator


# Submit one task to Mission Control
result = coordinator.execute_task(
    "Create a business plan for an AI education startup"
)


print("\n\n===== FINAL MISSION CONTROL RESULT =====")

print("\nTask:")
print(result["task"])

print("\nOverall Status:")
print(result["status"])

print("\nVerifier Quality Score:")
print(result["verifier"]["quality_score"], "/100")

print("\nReady for Final Report:")
print(result["verifier"]["ready_for_final"])

print("\n===== FINAL GENERATED REPORT =====\n")
print(result["final_report"])
