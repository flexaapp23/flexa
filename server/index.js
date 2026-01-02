/*
  Simple Express proxy for LMArenaBridge (local) and OpenRouter (paid)
  - POST /v1/chat/completions proxies to upstream based on user plan
  - Authorization: Bearer <apiKey> authenticates the caller
  - Plan mapping config via USERS_FILE or USERS env var
*/

const express = require('express');
const axios = require('axios');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const PORT = process.env.PORT || 3000;
const BRIDGE_URL = process.env.BRIDGE_URL || 'http://lmarena:8080';
const OPENROUTER_ENDPOINT = process.env.OPENROUTER_ENDPOINT || 'https://api.openrouter.ai/v1/chat/completions';
const OPENROUTER_KEY = process.env.OPENROUTER_API_KEY || '';
const QROQ_API_KEY = process.env.QROQ_API_KEY || '';
const QROQ_API_BASE = process.env.QROQ_API_BASE || 'https://api.qroq.example/v1';
const LITELLM_API_KEY = process.env.LITELLM_API_KEY || '';
const LITELLM_API_BASE = process.env.LITELLM_API_BASE || 'http://localhost:8080';
const LLM_PROVIDER_ORDER = (process.env.LLM_PROVIDER_ORDER || 'openrouter,qroq,litellm,bridge').split(',').map(s=>s.trim().toLowerCase());
const USERS_FILE = process.env.USERS_FILE || '/config/users.json'; // optional mounted file

let usersMap = {}; // apiKey -> plan ('free'|'paid')

// Load users file if present
try {
  const p = path.resolve(USERS_FILE);
  if (fs.existsSync(p)) {
    const raw = fs.readFileSync(p, 'utf8');
    usersMap = JSON.parse(raw);
    console.log('Loaded users map from', p);
  } else if (process.env.USERS) {
    try { usersMap = JSON.parse(process.env.USERS); console.log('Loaded users map from USERS env'); } catch { }
  } else {
    console.warn('No users file provided; use environment USERS or mount a users.json');
  }
} catch (e) { console.warn('Failed to load users map', e); }

const app = express();
app.use(bodyParser.json({ limit: '1mb' }));

// health
app.get('/health', (_req, res) => res.json({ ok: true }));

// simple middleware to require an API key
app.use('/v1', (req, res, next) => {
  const auth = (req.headers.authorization || '').trim();
  if (!auth || !auth.toLowerCase().startsWith('bearer ')) return res.status(401).json({ error: 'Missing Authorization header' });
  req.apiKey = auth.split(' ')[1];
  next();
});

function getPlanForApiKey(key, fallbackHeader) {
  if (!key && fallbackHeader) return fallbackHeader;
  if (usersMap && usersMap[key]) return usersMap[key];
  return 'free';
}

const RETRYABLE_STATUS = new Set([429, 502, 503, 504]);

async function callOpenRouter(body) {
  if (!OPENROUTER_KEY) throw new Error('OPENROUTER API key not configured');
  const headers = { 'Authorization': `Bearer ${OPENROUTER_KEY}`, 'Content-Type': 'application/json' };
  return axios.post(OPENROUTER_ENDPOINT, body, { headers, timeout: 2 * 60 * 1000 });
}

async function callQroq(body) {
  if (!QROQ_API_KEY) throw new Error('QROQ API key not configured');
  const url = `${QROQ_API_BASE.replace(/\/$/, '')}/chat/completions`;
  const headers = { 'Authorization': `Bearer ${QROQ_API_KEY}`, 'Content-Type': 'application/json' };
  return axios.post(url, body, { headers, timeout: 2 * 60 * 1000 });
}

async function callLiteLLM(body) {
  if (!LITELLM_API_KEY) throw new Error('LITELLM API key not configured');
  const url = `${LITELLM_API_BASE.replace(/\/$/, '')}/v1/chat/completions`;
  const headers = { 'Authorization': `Bearer ${LITELLM_API_KEY}`, 'Content-Type': 'application/json' };
  return axios.post(url, body, { headers, timeout: 2 * 60 * 1000 });
}

async function callBridge(body, apiKey) {
  const target = `${BRIDGE_URL.replace(/\/$/, '')}/v1/chat/completions`;
  const headers = { 'Content-Type': 'application/json', 'x-forwarded-api-key': apiKey };
  return axios.post(target, body, { headers, timeout: 2 * 60 * 1000 });
}

// Try a provider by name and return axios response; throws on non-retryable HTTP errors
async function tryProvider(name, body, apiKey) {
  name = (name || '').toString().toLowerCase();
  if (name === 'openrouter') return callOpenRouter(body);
  if (name === 'qroq') return callQroq(body);
  if (name === 'litellm' || name === 'litellm') return callLiteLLM(body);
  if (name === 'bridge') return callBridge(body, apiKey);
  throw new Error('unknown provider ' + name);
}

app.post('/v1/chat/completions', async (req, res) => {
  try {
    const apiKey = req.apiKey;
    const explicitProvider = (req.headers['x-provider'] || '').toString().toLowerCase();
    // If x-provider header is present, prefer that single provider (but still allow failover if it returns retryable status)
    const providersToTry = explicitProvider ? [explicitProvider] : LLM_PROVIDER_ORDER;

    let lastErr = null;
    for (const p of providersToTry) {
      try {
        const resp = await tryProvider(p, req.body, apiKey);
        return res.status(resp.status).json(resp.data);
      } catch (err) {
        const status = err?.response?.status;
        console.warn(`Provider ${p} failed:`, err?.response?.data || err.message || err);
        lastErr = err;
        if (status && RETRYABLE_STATUS.has(status)) {
          // try next provider
          continue;
        }
        // For other errors, try next provider if any remain, otherwise return error
        continue;
      }
    }

    // If we get here, all providers failed
    console.error('All providers failed', lastErr?.response?.data || lastErr?.message || lastErr);
    if (lastErr?.response) {
      return res.status(lastErr.response.status).json(lastErr.response.data);
    }
    res.status(500).json({ error: 'proxy_error', message: lastErr?.message || 'unknown error' });
  } catch (err) {
    console.error('proxy error', err?.response?.data || err.message || err);
    if (err.response) {
      return res.status(err.response.status).json(err.response.data);
    }
    res.status(500).json({ error: 'proxy_error', message: err.message });
  }
});

app.listen(PORT, () => console.log(`lmarena-proxy listening on ${PORT}`));
