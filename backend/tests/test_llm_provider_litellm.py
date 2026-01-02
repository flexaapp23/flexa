import httpx
from backend.app.services.llm_provider import LLMProvider


def test_litellm_preferred_and_works(monkeypatch):
    provider = LLMProvider()
    provider.providers = ['litellm', 'qroq', 'openrouter', 'openai']
    # Ensure module-level config is set so provider will be attempted
    import backend.app.services.llm_provider as lp
    monkeypatch.setattr(lp, 'LITELLM_API_KEY', 'dummy', raising=False)

    def good_lite(text):
        return {"flagged": False, "score": 0.0, "reason": None}

    monkeypatch.setattr(provider, '_litellm_moderate', good_lite)

    res = provider.moderate('test')
    assert res['provider'] == 'litellm'
    assert res['flagged'] is False


def test_litellm_rate_limit_falls_back(monkeypatch):
    provider = LLMProvider()
    provider.providers = ['litellm', 'qroq', 'openrouter', 'openai']
    # Ensure module-level keys are present so the provider will be used
    import backend.app.services.llm_provider as lp
    monkeypatch.setattr(lp, 'LITELLM_API_KEY', 'dummy', raising=False)
    monkeypatch.setattr(lp, 'QROQ_API_KEY', 'dummy', raising=False)

    def bad_lite(text):
        req = httpx.Request('POST', 'http://localhost:8080/moderations')
        resp = httpx.Response(429)
        raise httpx.HTTPStatusError('rate limited', request=req, response=resp)

    def good_qroq(text):
        return {"flagged": True, "score": 0.8, "reason": "violence"}

    monkeypatch.setattr(provider, '_litellm_moderate', bad_lite)
    monkeypatch.setattr(provider, '_qroq_moderate', good_qroq)

    res = provider.moderate('hello')
    assert res['provider'] == 'qroq'
    assert res['flagged'] is True