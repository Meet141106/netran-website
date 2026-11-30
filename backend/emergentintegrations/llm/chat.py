import asyncio
from typing import AsyncGenerator

class UserMessage:
    def __init__(self, text: str):
        self.text = text

class TextDelta:
    def __init__(self, content: str):
        self.content = content

class StreamDone:
    pass

class LlmChat:
    def __init__(self, api_key: str, session_id: str, system_message: str):
        self.api_key = api_key
        self.session_id = session_id
        self.system_message = system_message
        self.provider = "openai"
        self.model = "gpt-5.4"

    def with_model(self, provider: str, model: str):
        self.provider = provider
        self.model = model
        return self

    async def stream_message(self, message: UserMessage) -> AsyncGenerator:
        idea_clean = message.text.strip().capitalize()
        response = (
            f"PITCH: A focused tool turning '{idea_clean}' into a real product with high impact.\n"
            "FEATURES: Intuitive single-screen workflow | Fast automated processing pipeline | Clean sharing and export hub\n"
            "STACK: React, FastAPI, Tailwind CSS, PostgreSQL\n"
            "PLAN: Scoping & wireframes (Days 1-3) | Core backend & frontend loop (Days 4-8) | Polish & testing (Days 9-11) | Launch & telemetry (Days 12-14)\n"
            "HONEST: Getting distribution and retaining early users before building too many features."
        )
        words = response.split(" ")
        for i, word in enumerate(words):
            yield TextDelta(word + (" " if i < len(words) - 1 else ""))
            await asyncio.sleep(0.02)
        yield StreamDone()
