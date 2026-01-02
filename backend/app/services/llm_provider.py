import os
import time
import logging
from typing import Dict, Any, List

# Multi-provider LLM moderation with automatic failover.
# Providers are attempted in order configured via LLM_PROVIDER_ORDER (comma-separated names).
# Example: LLM_PROVIDER_ORDER=openrouter,openai

import httpx

logger = logging.getLogger("llm_provider")

OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
OPENAI_API_BASE = os.getenv("OPENAI_API_BASE", "https://api.openai.com/v1")
OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY")
OPENROUTER_API_BASE = os.getenv("OPENROUTER_API_BASE", "https://api.openrouter.ai/v1")
LITELLM_API_KEY = os.getenv("LITELLM_API_KEY")
LITELLM_API_BASE = os.getenv("LITELLM_API_BASE", "http://localhost:8080")
QROQ_API_KEY = os.getenv("QROQ_API_KEY")
QROQ_API_BASE = os.getenv("QROQ_API_BASE", "https://api.qroq.example/v1")
# Default order: try litellm first, then qroq, then openrouter, then openai
LLM_PROVIDER_ORDER = os.getenv("LLM_PROVIDER_ORDER", "litellm,qroq,openrouter,openai")
RETRYABLE_STATUS = {429, 502, 503, 504}


class LLMProvider:
    def __init__(self):
        # Normalize provider order
        self.providers = [p.strip().lower() for p in LLM_PROVIDER_ORDER.split(",") if p.strip()]

    def moderate(self, text: str) -> Dict[str, Any]:
        """Attempt moderation using configured providers in order, fail over on rate limits/temporary errors.

        Returns a dict: {'flagged': bool, 'score': float|None, 'reason': str|None, 'provider': str}
        """
        last_exc = None
        for name in self.providers:
            try:
                # Dynamic provider invocation: prefer instance-level/mocked methods for tests
                method = getattr(self, f"_{name}_moderate", None)
                if not callable(method):
                    logger.debug("Skipping provider %s (no method)", name)
                    continue

                # If the method is the original class method, ensure the corresponding API key is configured.
                class_method = getattr(LLMProvider, f"_{name}_moderate", None)
                has_key = {
                    'litellm': bool(LITELLM_API_KEY),
                    'qroq': bool(QROQ_API_KEY),
                    'openrouter': bool(OPENROUTER_API_KEY),
                    'openai': bool(OPENAI_API_KEY),
                }.get(name, False)

                if method == class_method and not has_key:
                    logger.debug('Skipping provider %s (not configured)', name)
                    continue

                logger.info('Trying %s moderation', name)
                res = method(text)
                res['provider'] = name
                return res

            except httpx.HTTPStatusError as e:
                status = e.response.status_code if e.response is not None else None
                logger.warning('Provider %s returned HTTP error %s: %s', name, status, str(e))
                last_exc = e
                if status in RETRYABLE_STATUS:
                    logger.info('Retryable error from %s; trying next provider', name)
                    continue
                # Non-retryable (e.g., 400): stop and re-raise
                raise
            except httpx.RequestError as e:
                logger.warning('Provider %s request failed: %s', name, str(e))
                last_exc = e
                # treat network errors as retryable and continue
                continue
            except Exception as e:
                logger.exception('Unexpected error using provider %s: %s', name, e)
                last_exc = e
                continue

        # All providers failed (or none configured): fallback to simple rule-based moderation
        logger.warning('All configured LLM providers failed or none configured; using local keyword fallback')
        return self._local_fallback(text)

    def _local_fallback(self, text: str) -> Dict[str, Any]:
        keywords = ["spam", "abuse", "attack", "hate"]
        for k in keywords:
            if k in text.lower():
                return {"flagged": True, "score": 0.99, "reason": f"contains '{k}'", 'provider': 'local'}
        return {"flagged": False, "score": 0.0, "reason": None, 'provider': 'local'}

    def _openai_moderate(self, text: str) -> Dict[str, Any]:
        url = f"{OPENAI_API_BASE}/moderations"
        headers = {"Authorization": f"Bearer {OPENAI_API_KEY}", "Content-Type": "application/json"}
        payload = {"input": text}
        r = httpx.post(url, json=payload, headers=headers, timeout=10.0)
        r.raise_for_status()
        j = r.json()
        res = j.get("results", [{}])[0]
        flagged = res.get("flagged", False)
        score = None
        categories = res.get("categories", {})
        reason = None
        if flagged:
            for k, v in categories.items():
                if v:
                    reason = k
                    break
        return {"flagged": flagged, "score": score, "reason": reason}

    def _openrouter_moderate(self, text: str) -> Dict[str, Any]:
        url = f"{OPENROUTER_API_BASE}/moderations"
        headers = {"Authorization": f"Bearer {OPENROUTER_API_KEY}", "Content-Type": "application/json"}
        payload = {"input": text}
        r = httpx.post(url, json=payload, headers=headers, timeout=10.0)
        r.raise_for_status()
        j = r.json()
        res = j.get("results", [{}])[0]
        flagged = res.get("flagged", False)
        score = None
        categories = res.get("categories", {})
        reason = None
        if flagged:
            for k, v in categories.items():
                if v:
                    reason = k
                    break
        return {"flagged": flagged, "score": score, "reason": reason}

    def _qroq_moderate(self, text: str) -> Dict[str, Any]:
        """Generic QROQ-compatible moderation endpoint. Configure with QROQ_API_KEY and QROQ_API_BASE."""
        url = f"{QROQ_API_BASE}/moderations"
        headers = {"Authorization": f"Bearer {QROQ_API_KEY}", "Content-Type": "application/json"}
        payload = {"input": text}
        r = httpx.post(url, json=payload, headers=headers, timeout=10.0)
        r.raise_for_status()
        j = r.json()
        # Expecting OpenAI-like response shape
        res = j.get("results", [{}])[0]
        flagged = res.get("flagged", False)
        score = None
        categories = res.get("categories", {})
        reason = None
        if flagged:
            for k, v in categories.items():
                if v:
                    reason = k
                    break
        return {"flagged": flagged, "score": score, "reason": reason}

    def _litellm_moderate(self, text: str) -> Dict[str, Any]:
        """Call a LiteLLM moderation endpoint. Defaults to POST {LITELLM_API_BASE}/moderations
        expecting an OpenAI-like response shape.
        """
        url = f"{LITELLM_API_BASE.rstrip('/')}/moderations"
        headers = {"Authorization": f"Bearer {LITELLM_API_KEY}", "Content-Type": "application/json"}
        payload = {"input": text}
        r = httpx.post(url, json=payload, headers=headers, timeout=10.0)
        r.raise_for_status()
        j = r.json()
        res = j.get("results", [{}])[0]
        flagged = res.get("flagged", False)
        score = None
        categories = res.get("categories", {})
        reason = None
        if flagged:
            for k, v in categories.items():
                if v:
                    reason = k
                    break
        return {"flagged": flagged, "score": score, "reason": reason}


llm_provider = LLMProvider()
