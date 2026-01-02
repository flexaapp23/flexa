FROM python:3.11-slim

# Install git and build deps
RUN apt-get update && apt-get install -y git build-essential --no-install-recommends && rm -rf /var/lib/apt/lists/*

WORKDIR /opt/LMArenaBridge

# Clone the specific upstream repo (latest at build time)
RUN git clone https://github.com/CloudWaddie/LMArenaBridge.git .

# Install python requirements
RUN pip install --no-cache-dir -r requirements.txt || true

# Expose port commonly used; LMArenaBridge may run on 8080 (we use env to override)
ENV HOST=0.0.0.0
ENV PORT=8080
EXPOSE 8080

# Default command: try to run uvicorn if app module present, otherwise fallback to main.py
CMD ["bash", "-lc", "(uvicorn main:app --host 0.0.0.0 --port ${PORT} --reload) || (python main.py)"]
