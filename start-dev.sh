#!/usr/bin/env bash
# PSX Trading Terminal — Quick Start Script
# Usage: ./start-dev.sh

set -e

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m'

log()  { echo -e "${GREEN}[PSX]${NC} $1"; }
warn() { echo -e "${YELLOW}[PSX]${NC} $1"; }
err()  { echo -e "${RED}[PSX]${NC} $1"; }

echo -e "${CYAN}"
echo "╔══════════════════════════════════════════════╗"
echo "║   PSX Hedge Fund Trading Terminal            ║"
echo "║   Dev Environment Startup                    ║"
echo "╚══════════════════════════════════════════════╝"
echo -e "${NC}"

# Check prerequisites
check_command() {
    if ! command -v $1 &> /dev/null; then
        err "$1 is not installed. Please install it first."
        exit 1
    fi
    log "$1 ✓"
}

log "Checking prerequisites..."
check_command node
check_command dotnet
check_command python3

# ── AI Service ──────────────────────────────────────
log "Starting AI Service (Python FastAPI)..."
cd ai-service
if [ ! -d "venv" ]; then
    warn "Creating Python virtual environment..."
    python3 -m venv venv
fi
source venv/bin/activate 2>/dev/null || source venv/Scripts/activate 2>/dev/null
pip install -r requirements.txt -q
cp .env.example .env 2>/dev/null || true
uvicorn main:app --host 0.0.0.0 --port 8000 --reload &
AI_PID=$!
log "AI Service started (PID: $AI_PID) → http://localhost:8000"
cd ..

# ── Backend ─────────────────────────────────────────
log "Starting .NET Backend..."
cd backend/PSX.API
dotnet restore -q
dotnet ef database update --project ../PSX.Infrastructure --startup-project . 2>/dev/null || warn "DB migration skipped (may need manual setup)"
dotnet run --urls http://0.0.0.0:5000 &
BACKEND_PID=$!
log "Backend started (PID: $BACKEND_PID) → http://localhost:5000"
cd ../..

# ── Web App ─────────────────────────────────────────
log "Starting Web App (React + Vite)..."
cd web-app
npm install -q
cp .env.example .env 2>/dev/null || true
npm run dev &
WEB_PID=$!
log "Web App started (PID: $WEB_PID) → http://localhost:3000"
cd ..

echo ""
echo -e "${GREEN}╔══════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║  All services started!                       ║${NC}"
echo -e "${GREEN}║                                              ║${NC}"
echo -e "${GREEN}║  Web App:    http://localhost:3000           ║${NC}"
echo -e "${GREEN}║  API:        http://localhost:5000           ║${NC}"
echo -e "${GREEN}║  Swagger:    http://localhost:5000/swagger   ║${NC}"
echo -e "${GREEN}║  AI Service: http://localhost:8000           ║${NC}"
echo -e "${GREEN}║  AI Docs:    http://localhost:8000/docs      ║${NC}"
echo -e "${GREEN}╚══════════════════════════════════════════════╝${NC}"
echo ""
echo "Press Ctrl+C to stop all services"

# Wait and cleanup on exit
trap "kill $AI_PID $BACKEND_PID $WEB_PID 2>/dev/null; log 'All services stopped.'" EXIT
wait
