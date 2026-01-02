import httpx
from backend.app.services.llm_provider import LLMProvider


def test_qroq_preferred_and_works(monkeypatch):
    provider = LLMProvider()
    # Ensure qroq is in order
    provider.providers = ['qroq', 'openrouter', 'openai']

    def good_qroq(text):
        return {"flagged": True, "score": 0.9, "reason": "violence"}

    monkeypatch.setattr(provider, '_qroq_moderate', good_qroq)

    res = provider.moderate('test')
    assert res['provider'] == 'qroq'
    assert res['flagged'] is True


def test_qroq_rate_limit_falls_back(monkeypatch):
    provider = LLMProvider()
    provider.providers = ['qroq', 'openrouter', 'openai']

    def bad_qroq(text):
        req = httpx.Request('POST', 'https://api.qroq.example/v1/moderations')
        resp = httpx.Response(429)
        raise httpx.HTTPStatusError('rate limited', request=req, response=resp)

    def good_openrouter(text):
        return {"flagged": False, "score": 0.0, "reason": None}

    monkeypatch.setattr(provider, '_qroq_moderate', bad_qroq)
    monkeypatch.setattr(provider, '_openrouter_moderate', good_openrouter)

    res = provider.moderate('hello')
    assert res['provider'] == 'openrouter'
    assert res['flagged'] is False
