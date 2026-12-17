import httpx
import pytest
from fastapi import HTTPException

from app.api.routes.chatbot import send_chat_message
from app.core.config import settings
from app.integrations.openai import (
    OpenAIClient,
    OpenAIConfigurationError,
    OpenAIServiceError,
)
from app.schemas.chatbot import ChatMessageCreate
from app.services.climate_service import ClimateService


def test_openai_client_sends_context_and_returns_chat_response(monkeypatch):
    captured = {}

    def mock_post(url, **kwargs):
        captured["url"] = url
        captured["kwargs"] = kwargs
        return httpx.Response(
            200,
            json={"choices": [{"message": {"content": "Current conditions are stable."}}]},
            request=httpx.Request("POST", url),
        )

    monkeypatch.setattr("app.integrations.openai.client.httpx.post", mock_post)
    client = OpenAIClient(api_key="test-key", model="test-model")

    response = client.generate_climate_response(
        "How is the weather?",
        context={"temperature": 22.5, "humidity": 60},
    )

    assert response == "Current conditions are stable."
    assert captured["url"] == "https://api.openai.com/v1/chat/completions"
    assert captured["kwargs"]["headers"]["Authorization"] == "Bearer test-key"
    assert captured["kwargs"]["json"]["model"] == "test-model"
    assert "temperature=22.5 C" in captured["kwargs"]["json"]["messages"][0]["content"]


def test_openai_client_fails_explicitly_without_api_key():
    with pytest.raises(OpenAIConfigurationError):
        OpenAIClient(api_key="").generate_climate_response("Hello")


def test_openai_client_surfaces_upstream_failure(monkeypatch):
    def mock_post(url, **kwargs):
        request = httpx.Request("POST", url)
        return httpx.Response(429, request=request)

    monkeypatch.setattr("app.integrations.openai.client.httpx.post", mock_post)

    with pytest.raises(OpenAIServiceError):
        OpenAIClient(api_key="test-key").generate_climate_response("Hello")


def test_chatbot_uses_labeled_telemetry_reply_without_openai_configuration(monkeypatch):
    monkeypatch.setattr(settings, "OPENAI_API_KEY", "")
    monkeypatch.setattr(
        ClimateService,
        "get_current_climate",
        lambda: {"temperature": 22.5, "humidity": 60},
    )

    response = send_chat_message(ChatMessageCreate(message="What is the temperature?"))

    assert response["response_mode"] == "telemetry_fallback"
    assert "not a ChatGPT-generated answer" in response["assistant_reply"]
    assert "22.5°C" in response["assistant_reply"]
