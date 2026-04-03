# Smart Procurement & Inventory Intelligence Platform

This project is a comprehensive enterprise SaaS for procurement and inventory logic, divided into a full monorepo architecture. 

## Features
- **Frontend**: Next.js App Router, Tailwind CSS, Recharts
- **Backend API**: Node.js + Express, Prisma ORM
- **Python Service**: FastAPI for Machine Learning & Data Intelligence
- **Data Stores**: PostgreSQL, Redis (BullMQ via Node)

## Project Structure
```
root
├── docker-compose.yml 
├── frontend/         # Next.js 15 UI
├── backend/          # Node.js API Service
└── python-service/   # FastAPI Microservice
```

## Getting Started

### 1. Database & Infrastructure
Ensure Docker is installed (with `docker compose`).
```bash
docker compose up -d postgres redis
```

> **Note**: If your system does not support `docker compose`, use standard containers:
> `docker run -d --name postgres -e POSTGRES_PASSWORD=password123 -e POSTGRES_USER=admin -e POSTGRES_DB=smart_procurement -p 5432:5432 postgres:15-alpine`
> `docker run -d --name redis -p 6379:6379 redis:7-alpine`

### 2. Backend API
```bash
cd backend

# Install modules
npm install

# Push Database Schema structure
npx prisma db push

# Seed Dummy Data
npm run prisma seed

# Run Server in Dev
npm run dev
```
The node API runs on `http://localhost:3001`.
Swagger Docs will be at `http://localhost:3001/api-docs`.

### 3. Frontend App
```bash
cd frontend
npm install
npm run dev
```
The Next.js app will be accessible at `http://localhost:3000`.

### 4. Python Microservice
```bash
cd python-service
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload
```
The python API runs on `http://localhost:8000`.

## Test Credentials
After running the Prisma seed, the following accounts are available:
- **Admin**: `admin@example.com` | `password123`
- **Inventory**: `inventory@example.com` | `password123`
- **Procurement**: `procurement@example.com` | `password123`
- **Supplier**: `vendor@globalelec.com` | `password123`
