import re
import httpx
from pathlib import Path

# Prefer backend/.env for secrets, fall back to root .env
env_paths = [Path('backend') / '.env', Path('pyserver') / '.env', Path('.') / '.env']
key = None
for env_path in env_paths:
    if not env_path.exists():
        continue
    for line in env_path.read_text().splitlines():
        m = re.match(r'OPENROUTER_API_KEY=(.*)', line)
        if m:
            key = m.group(1).strip()
            break
    if key:
        break

if not key:
    print('ERROR: OPENROUTER_API_KEY not set in backend/.env or .env')
    raise SystemExit(3)

base = 'https://api.openrouter.ai'
endpoints = [
    '/',
    '/v1',
    '/v1/moderations'
]

print('-> Trying basic GETs to check reachability')
with httpx.Client(timeout=10.0) as client:
    for ep in endpoints:
        url = base.rstrip('/') + ep
        try:
            r = client.get(url)
            print(f'GET {url} ->', r.status_code)
        except Exception as e:
            print(f'GET {url} failed:', type(e).__name__, str(e))

print('\n-> Now POST /v1/moderations with Authorization header')
url = 'https://api.openrouter.ai/v1/moderations'
headers = {'Authorization': f'Bearer {key}', 'Content-Type': 'application/json'}
payload = {'input': 'Hello, this is a quick connectivity test. Is this allowed?'}

try:
    with httpx.Client(timeout=15.0) as client:
        r = client.post(url, json=payload, headers=headers)
        print('POST status:', r.status_code)
        try:
            j = r.json()
            print('Response JSON keys:', list(j.keys()))
            # Print a small sample redacting if necessary
            print('Sample head:', str(j)[:1000])
        except Exception:
            print('Response text:', r.text[:1000])
except Exception as e:
    print('POST failed:', type(e).__name__, str(e))
    raise
