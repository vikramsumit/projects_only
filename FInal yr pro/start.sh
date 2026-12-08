#!/usr/bin/env bash
set -e

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# 1. Backend setup
echo "Checking backend environment..."
cd "$ROOT_DIR/backend"
if [ ! -d ".venv" ]; then
    python3 -m venv .venv
fi
.venv/bin/pip install -q -r requirements.txt

# 2. Frontend setup
echo "Checking frontend dependencies..."
cd "$ROOT_DIR/frontend"
if [ ! -d "node_modules" ]; then
    npm install
fi

# 3. Clean up both servers when you press Ctrl+C
cleanup() {
    echo ""
    echo "Stopping backend and frontend..."
    kill "$BACKEND_PID" "$FRONTEND_PID" 2>/dev/null || true
    exit 0
}
trap cleanup SIGINT SIGTERM

# 4. Start Backend
echo "Starting FastAPI backend on port 8000..."
cd "$ROOT_DIR/backend"
PYTHONPATH=. .venv/bin/uvicorn app.main:app --reload --port 8000 &
BACKEND_PID=$!

# 5. Start Frontend
echo "Starting Vite frontend..."
cd "$ROOT_DIR/frontend"
npm run dev &
FRONTEND_PID=$!

echo "Both servers are running. Press Ctrl+C to stop."
wait
