from typing import Any, Dict, Optional

import httpx

from app.core.config import settings


class OpenAIConfigurationError(RuntimeError):
    """Raised when the server-side OpenAI API key is missing."""


class OpenAIServiceError(RuntimeError):
    """Raised when OpenAI does not return a usable response."""


class OpenAIClient:
    """OpenAI chat-completions client with ClimaXTwin telemetry context."""

    def __init__(self, api_key: Optional[str] = None, model: Optional[str] = None):
        configured_key = api_key if api_key is not None else settings.OPENAI_API_KEY
        self.api_key = configured_key.strip()
        self.model = (model or settings.OPENAI_MODEL).strip()

    def generate_climate_response(
        self, prompt: str, context: Optional[Dict[str, Any]] = None
    ) -> str:
        if not self.api_key or "your_" in self.api_key.lower():
            raise OpenAIConfigurationError(
                "OpenAI is not configured. Set OPENAI_API_KEY on the backend."
            )

        telemetry = context or {}
        system_prompt = (
            "You are ClimaXTwin AI, a helpful climate and environmental data assistant. "
            "Use the supplied telemetry as current observed context, distinguish observations "
            "from forecasts, and do not invent measurements.\n"
            f"Current telemetry: temperature={telemetry.get('temperature', 'unknown')} C, "
            f"humidity={telemetry.get('humidity', 'unknown')}%, "
            f"AQI={telemetry.get('aqi', 'unknown')}, "
            f"soil moisture={telemetry.get('soil_moisture', 'unknown')}%, "
            f"precipitation={telemetry.get('precipitation', 'unknown')} mm/h."
        )

        try:
            response = httpx.post(
                "https://api.openai.com/v1/chat/completions",
                headers={"Authorization": f"Bearer {self.api_key}"},
                json={
                    "model": self.model,
                    "messages": [
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": prompt},
                    ],
                },
                timeout=30.0,
            )
            response.raise_for_status()
            content = response.json()["choices"][0]["message"]["content"]
        except (httpx.HTTPError, ValueError, KeyError, IndexError, TypeError) as exc:
            raise OpenAIServiceError("OpenAI did not return a valid chat response.") from exc

        if not isinstance(content, str) or not content.strip():
            raise OpenAIServiceError("OpenAI returned an empty chat response.")
        return content.strip()
