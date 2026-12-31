# bcs1minutes — Complete BCS Preparation Platform

> "প্রতিদিন একটু একটু করে, বিসিএস প্রস্তুতি সম্পূর্ণ হোক।"

## Architecture
- **Frontend:** Next.js (App Router) + TypeScript + Tailwind CSS (`frontend/`)
- **Backend:** Django 5 + Django REST Framework + JWT + PostgreSQL (`backend/`)
- **Design System:** Dark Navy `#101827`, Off White `#F5F3ED`, Yellow `#FFD54A`, Cyan `#43C6DB`, White `#FFFFFF`, Hind Siliguri + Inter fonts.

## Quick Start (Local Development)

### 1. Backend (Django)
```bash
cd backend
cp .env.example .env
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
python manage.py makemigrations accounts learning practice core
python manage.py migrate
python manage.py seed_bcs1minutes
python manage.py runserver
```
Demo Admin created by seed: `admin@bcs1minutes.com` / `ChangeMe@12345` (change immediately in production).
Preserved demo lesson slug: `/lessons/constitution-of-bangladesh` (**"বাংলাদেশের সংবিধান কী? – সহজ পরিচিতি"**).

### 2. Frontend (Next.js)
```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```
Open `http://localhost:3000`.

### 3. Docker Compose (PostgreSQL + Backend + Frontend)
```bash
docker compose up --build
```

## Push to GitHub
Run these commands locally inside the unzipped `bcs1minutes-fullstack` folder:
```bash
git init
git add .
git commit -m "first commit: BCS1Minutes full-stack platform"
git branch -M main
git remote add origin https://github.com/bcs1minutes/bcs1minutes.git
git push -u origin main
```

## Documentation
- [API Documentation](API_DOCS.md)
- [Database Schema](DATABASE_SCHEMA.md)
- [Testing Report & Limitations](TESTING_REPORT.md)
