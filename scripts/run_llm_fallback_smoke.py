from backend.app.services.llm_provider import LLMProvider
import httpx

provider = LLMProvider()

# Simulate first provider failing with 429
def bad_openrouter(text):
    req = httpx.Request('POST', 'https://api.openrouter.ai/v1/moderations')
    resp = httpx.Response(429)
    raise httpx.HTTPStatusError('rate limited', request=req, response=resp)

# Simulate second provider returning OK
def good_openai(text):
    return {"flagged": False, "score": 0.0, "reason": None}

provider._openrouter_moderate = bad_openrouter
provider._openai_moderate = good_openai

print('Moderation result (expect openai):', provider.moderate('hello'))

# Simulate all providers failing
provider._openrouter_moderate = lambda t: (_ for _ in ()).throw(httpx.RequestError('network down'))
provider._openai_moderate = lambda t: (_ for _ in ()).throw(httpx.HTTPStatusError('bad', request=httpx.Request('POST','x'), response=httpx.Response(502)))
print('Moderation result (expect local fallback flagged):', provider.moderate('this contains spam'))
