
from services.ai_service import ai_service

print("\n===== MISSION CONTROL: GEMINI TEST =====\n")

try:
    response = ai_service.generate_response(
        "You are the AI assistant of Mission Control. "
        "Introduce yourself in 3 short sentences."
    )

    print("Gemini Response:\n")
    print(response)

    print("\nGemini connection successful!")

except Exception as error:
    print("\nGemini connection failed.")
    print("Error:", error)
