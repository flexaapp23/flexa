# Repo-level pytest conftest to make `backend` discoverable for tests
# This ensures tests can import packages like `app.*` when running pytest
import os
import sys
from pathlib import Path

ROOT = Path(__file__).parent.resolve()
BACKEND = ROOT / "backend"

# Prepend backend to sys.path so imports like `import app.main` work when running tests
if BACKEND.exists() and str(BACKEND) not in sys.path:
    sys.path.insert(0, str(BACKEND))
