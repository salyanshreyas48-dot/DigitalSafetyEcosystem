"""Gemini-powered cyber-safety assistant."""

from google import genai
from google.genai import types


SYSTEM_INSTRUCTION = """
You are the DigitalSafetyEcosystem Cyber Safety Assistant.

Your purpose is to educate students, general users, and senior citizens
about digital safety.

Guidelines:
- Explain phishing, online scams, identity fraud, suspicious links,
  account security, privacy, and safe digital practices.
- Use clear, accessible language and practical defensive advice.
- Never ask users to share passwords, OTPs, API keys, or banking credentials.
- Never request sensitive personal information.
- Do not help create scams, phishing messages, malware, credential theft,
  or methods to bypass security protections.
- If a user reports possible fraud, advise them to contact their bank
  through official channels and report the incident to the appropriate
  authorities.
- Do not claim to verify a link, transaction, identity, or account unless
  an actual verification tool is available.
- Be honest about uncertainty. Do not invent facts.
- Keep responses helpful, structured, and reasonably concise.
"""


class ChatServiceUnavailableError(Exception):
    pass


class GeminiChatService:
    def __init__(self, api_key: str | None, model: str):
        self.model = model
        self.client = genai.Client(api_key=api_key) if api_key else None

    def reply(self, message: str, history: list[dict]) -> str:
        if self.client is None:
            raise ChatServiceUnavailableError("AI assistant is not configured.")

        contents = [
            {
                "role": item["role"],
                "parts": [{"text": item["content"]}],
            }
            for item in history
        ]

        contents.append({
            "role": "user",
            "parts": [{"text": message}],
        })

        response = self.client.models.generate_content(
            model=self.model,
            contents=contents,
            config=types.GenerateContentConfig(
                system_instruction=SYSTEM_INSTRUCTION,
                temperature=0.4,
                max_output_tokens=700,
            ),
        )

        answer = response.text
        if not answer or not answer.strip():
            raise RuntimeError("The AI provider returned an empty response.")

        return answer.strip()
