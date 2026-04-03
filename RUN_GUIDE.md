# Run Guide: Smart Procurement & Inventory Intelligence Platform

This guide outlines exactly how to launch and verify the project either locally or using Docker.

## 1. Quick Start: Using Docker (Recommended)

This is the easiest way to spin up all 5 services with one command.

### Prerequisites:
- Docker and Docker Compose installed.

### Steps:
1.  **Open a terminal** in the project root directory.
2.  **Pull and build the services**:
    ```bash
    docker compose up --build
    ```
3.  **Access the applications**:
    - **Frontend**: [http://localhost:3000](http://localhost:3000)
    - **Backend API**: [http://localhost:3001/api](http://localhost:3001/api)
    - **Python AI**: [http://localhost:8000](http://localhost:8000)

---

## 2. Manual Setup (For Development)

Use this method if you want to run services individually without containers.

### Prerequisites:
- Node.js (v20+) and Python (v3.11+).
- PostgreSQL and Redis running locally.

### Step 1: Databases
Ensure your `.env` in the `/backend` folder reflects your local credentials.
```bash
# Example DATABASE_URL
DATABASE_URL="postgresql://user:pass@localhost:5432/smart_procurement"
```

### Step 2: Backend (Node.js)
```bash
cd backend
npm install
npx prisma generate
npx prisma db push
npm run dev
```

### Step 3: Python Microservice
```bash
cd python-service
pip install -r requirements.txt
python main.py
```

### Step 4: Frontend (Next.js)
```bash
cd frontend
npm install
npm run dev
```

---

## 3. Demo Credentials

After seeding the database (handled automatically via `docker compose`), you can log in as:

- **Admin Account**:
    - Email: `admin@example.com`
    - Password: `password123`
- **Procurement Officer**:
    - Email: `procurement@example.com`
    - Password: `password123`
- **Inventory Manager**:
    - Email: `inventory@example.com`
    - Password: `password123`

## 4. Verification Checkpoints
1.  **Login Screen**: Enter the admin email and password.
2.  **Dashboard**: Confirm the **"AI Insight"** tag appears on the cards (verifies Python bridge).
3.  **Inventory**: Navigate to **Products** and check the stock levels.
4.  **Purchase Orders**: Click a PO, use the **Approval buttons**, and check if the status updates in real-time.
