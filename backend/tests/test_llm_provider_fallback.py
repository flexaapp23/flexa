import httpx
import pytest
from backend.app.services.llm_provider import LLMProvider


def test_fallback_from_rate_limit(monkeypatch):
    provider = LLMProvider()

    # Simulate openrouter raising HTTPStatusError with 429
    def bad_openrouter(text):
        req = httpx.Request('POST', 'https://api.openrouter.ai/v1/moderations')
        resp = httpx.Response(429)
        raise httpx.HTTPStatusError('rate limited', request=req, response=resp)

    # Simulate openai returning a non-flagged response
    def good_openai(text):
        return {"flagged": False, "score": 0.0, "reason": None}

    monkeypatch.setattr(provider, '_openrouter_moderate', bad_openrouter)
    monkeypatch.setattr(provider, '_openai_moderate', good_openai)

    # Ensure order (openrouter,openai)
    res = provider.moderate('test')
    assert res['provider'] == 'openai'
    assert res['flagged'] is False


def test_all_providers_fail_local_fallback(monkeypatch):
    provider = LLMProvider()

    def bad1(text):
        raise httpx.RequestError('network down')

    def bad2(text):
        req = httpx.Request('POST', 'https://api.openai.com/v1/moderations')
        resp = httpx.Response(502)
        raise httpx.HTTPStatusError('bad gateway', request=req, response=resp)

    monkeypatch.setattr(provider, '_openrouter_moderate', bad1)
    monkeypatch.setattr(provider, '_openai_moderate', bad2)

    res = provider.moderate('contains spam word')
    assert res['provider'] == 'local'
    assert res['flagged'] is True
    assert "spam" in res['reason']
