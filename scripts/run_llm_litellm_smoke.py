from backend.app.services.llm_provider import LLMProvider
import httpx

p = LLMProvider()
# simulate litellm rate limit then qroq success
p._litellm_moderate = lambda t: (_ for _ in ()).throw(httpx.HTTPStatusError('rate', request=httpx.Request('POST','x'), response=httpx.Response(429)))
p._qroq_moderate = lambda t: {"flagged": True, "score": 0.8, "reason": "violence"}
print('Smoke result (expect qroq):', p.moderate('test'))

# simulate litellm network fail and all others fail -> local fallback
p._litellm_moderate = lambda t: (_ for _ in ()).throw(httpx.RequestError('network'))
p._qroq_moderate = lambda t: (_ for _ in ()).throw(httpx.RequestError('network'))
p._openrouter_moderate = lambda t: (_ for _ in ()).throw(httpx.RequestError('network'))
print('Smoke result (expect local fallback):', p.moderate('contains spam'))