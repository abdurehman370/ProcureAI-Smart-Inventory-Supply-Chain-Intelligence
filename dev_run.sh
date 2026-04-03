#!/bin/bash

# 1. Cleanup existing processes to free up ports
echo "Cleaning up existing processes on ports 3000, 3001, and 8000..."
# Using lsof/fuser to kill any node/python apps from previous runs
sudo fuser -k 3000/tcp 3001/tcp 8000/tcp 2>/dev/null || true

# 2. Start Docker Containers (Database & Redis)
echo "Starting PostgreSQL (port 5433) and Redis (port 6380)..."
sudo docker rm -f smart_proc_db 2>/dev/null
sudo docker rm -f smart_proc_redis 2>/dev/null
sudo docker run -d --name smart_proc_db -e POSTGRES_USER=admin -e POSTGRES_PASSWORD=password123 -e POSTGRES_DB=smart_procurement -p 5433:5432 postgres:15-alpine
sudo docker run -d --name smart_proc_redis -p 6380:6379 redis:7-alpine

# 3. Setup Backend
echo "Initializing Backend..."
cd backend
npm install
npx prisma generate
npx prisma db push
npx prisma db seed

# 4. Setup Python Service (VENV)
echo "Setting up Python Virtual Environment..."
cd ../python-service
python3 -m venv venv
source venv/bin/activate
pip install --upgrade pip
pip install -r requirements.txt

# 5. Start everything
echo "Launching all services in background..."
cd ../backend && npm run dev & # Backend (3001)
cd ../python-service && source venv/bin/activate && python3 main.py & # Python AI (8000)
cd ../frontend && npm run dev & # Frontend (3000)

echo ""
echo "===================================================="
echo "SMART PROCUREMENT IS STARTING"
echo "===================================================="
echo "Backend: http://localhost:3001"
echo "Python AI: http://localhost:8000"
echo "Frontend: http://localhost:3000"
echo "===================================================="
echo "Log in as: admin@example.com / password123"
echo "===================================================="
