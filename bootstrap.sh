#!/usr/bin/env bash
set -euo pipefail

echo "Bootstrapping LMArenaBridge (local manual install)"
if [ ! -d "LMArenaBridge" ]; then
  git clone https://github.com/CloudWaddie/LMArenaBridge.git
fi
cd LMArenaBridge
python -m venv .venv
. .venv/bin/activate
pip install -r requirements.txt
# Run using python main.py or uvicorn main:app
echo "To run: . .venv/bin/activate && python main.py  (or uvicorn main:app --reload)"
