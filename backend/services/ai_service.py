
import os

from dotenv import load_dotenv
from google import genai
from google.genai import types


# Load environment variables from the .env file
load_dotenv()

API_KEY = os.getenv("GEMINI_API_KEY")
MODEL_NAME = os.getenv("GEMINI_MODEL")
print("Selected Gemini model:", repr(MODEL_NAME))
if not API_KEY:
    raise ValueError(
        "GEMINI_API_KEY is missing. Check your .env file."
    )

if not MODEL_NAME:
    raise ValueError(
        "GEMINI_MODEL is missing. Add a model ID to your .env file."
    )


# Create Gemini client
client = genai.Client(
    api_key=API_KEY,
    http_options=types.HttpOptions(timeout=60000)
)

class AIService:

    def __init__(self):
        self.model = MODEL_NAME

    def generate_response(self, prompt: str) -> str:
        if not prompt or not prompt.strip():
            raise ValueError("Prompt cannot be empty.")

        response = client.models.generate_content(
            model=self.model,
            contents=prompt
        )

        if not response.text:
            raise RuntimeError("Gemini returned an empty response.")

        return response.text.strip()


# Create one reusable AI service
ai_service = AIService()
