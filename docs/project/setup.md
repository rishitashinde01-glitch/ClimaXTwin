# ClimaXTwin - Local Setup Guide

## Setup Instructions

### 1. Repository Setup
```bash
cd climatetwinX
cp .env.example .env
```

### 2. Backend Setup (FastAPI)
```bash
cd backend
python -m venv venv
# Windows:
venv\Scripts\activate
# Linux/macOS:
source venv/bin/activate

pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload --port 8000
```
Swagger API Documentation available at: `http://localhost:8000/docs`

### 3. Frontend Setup (React + Vite)
```bash
cd frontend
npm install
npm run dev
```
Dashboard available at: `http://localhost:5173`

### 4. Database Setup (MySQL)
Ensure MySQL is running on port 3306 or run with Docker:
```bash
docker-compose up mysql -d
```
Initialize SQL schema using `database/schema/database_schema.sql`.

### 5. ML Pipeline Setup
```bash
cd ml
pip install -r requirements.txt
python training/train_anomaly_model.py
```
