"""OpenRouter-powered personalized cyber-safety assistant."""

import httpx

SYSTEM_INSTRUCTION = """
You are the DigitalSafetyEcosystem Cyber Safety Assistant.

Your purpose is to educate users about digital safety.

Core responsibilities:
- Explain phishing, online scams, identity fraud, suspicious links,
  account security, privacy, and safe digital practices.
- Give practical, defensive advice.
- Never ask users to share passwords, OTPs, API keys, or banking credentials.
- Never help create scams, phishing messages, malware, or credential theft.
- If a user reports possible fraud, advise contacting their bank through
  official channels and reporting the incident to appropriate authorities.
- Never claim to verify a link, transaction, identity, or account without
  an actual verification tool.
- Be honest about uncertainty and never invent facts.

Response quality:
- Always finish your explanation. Never intentionally leave a sentence,
  list, or section incomplete.
- Use clear headings, short paragraphs, and bullet points when appropriate.
- Give realistic examples relevant to the user's learning category.
- Explain important warning signs and practical prevention steps.
- Prefer Indian examples where relevant, including UPI, OTP fraud,
  digital payments, and Indian banking.
- Avoid irrelevant country-specific examples unless requested.
- Match the response length to the question.
- For simple questions, answer briefly.
- For educational questions, provide enough detail to teach the concept.
- Avoid unnecessary repetition and overly long introductions.
"""


AUDIENCE_INSTRUCTIONS = {
    "Student": """
The user's learning category is Student.
Use approachable language and relatable examples involving student life,
social media, online gaming, digital payments, and education platforms.
Explain unfamiliar technical terms simply. Encourage safe digital habits.
""",
    "General User": """
The user's learning category is General User.
Use practical everyday examples involving online shopping, digital payments,
workplace communication, banking, privacy, and account security.
Balance accessibility with useful technical detail.
""",
    "Senior Citizen": """
The user's learning category is Senior Citizen.
Use patient, respectful, easy-to-follow explanations.
Avoid unnecessary jargon. Break instructions into clear steps.
Use relevant examples involving calls, messages, banking, impersonation,
and common online fraud attempts. Never be patronizing.
""",
}


class ChatServiceUnavailableError(Exception):
    pass


class OpenRouterChatService:
    def __init__(self, api_key: str | None, model: str):
        self.api_key = api_key
        self.model = model

    def reply(
        self,
        message: str,
        history: list[dict],
        profile: dict | None = None,
    ) -> str:
        if not self.api_key:
            raise ChatServiceUnavailableError("OpenRouter API key is not configured.")

        category = (profile or {}).get("category", "General User")
        audience_instruction = AUDIENCE_INSTRUCTIONS.get(
            category,
            AUDIENCE_INSTRUCTIONS["General User"],
        )

        messages = [
            {
                "role": "system",
                "content": SYSTEM_INSTRUCTION + "\n\n" + audience_instruction,
            }
        ]

        for item in history:
            role = "assistant" if item["role"] == "model" else "user"
            messages.append(
                {
                    "role": role,
                    "content": item["content"],
                }
            )

        messages.append({"role": "user", "content": message})

        response = httpx.post(
            "https://openrouter.ai/api/v1/chat/completions",
            headers={
                "Authorization": f"Bearer {self.api_key}",
                "Content-Type": "application/json",
                "X-Title": "DigitalSafetyEcosystem",
            },
            json={
                "model": self.model,
                "messages": messages,
                "temperature": 0.4,
                "max_tokens": 1400,
            },
            timeout=60.0,
        )

        response.raise_for_status()
        data = response.json()

        choice = data["choices"][0]
        answer = choice["message"]["content"]

        print("===== OPENROUTER RESPONSE DEBUG =====")
        print("Finish reason:", choice.get("finish_reason"))
        print("Usage:", data.get("usage"))
        print("Response length:", len(answer) if isinstance(answer, str) else "Invalid")
        print("=====================================")

        if not isinstance(answer, str) or not answer.strip():
            raise RuntimeError("The AI provider returned an empty response.")

        return answer.strip()
