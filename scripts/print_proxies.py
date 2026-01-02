import os, json
proxies = {k:v for k,v in os.environ.items() if 'PROXY' in k.upper()}
print(json.dumps(proxies, indent=2))
