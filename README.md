# CoachHub - Personal Trainer Scheduling Platform

A full-stack scheduling and client-management platform designed for personal trainers to organize clients, workouts, goals, and appointments all in one place.

CoachHub is a portfolio-level MVP to practice building a real SaaS-style product with a modern React frontend and FastAPI backend.

CoachHub models a real personal trainer's business workflow -- scheduling sessions, tracking client progress, managing goals, and viewing operational insights in a single dashboard.

## Screenshots

- ![Log In Page](screenshots/LogInPage.png)

- ![Home Page](screenshots/HomePage.png)

- ![Dashboard](screenshots/Dashboard.png)

- ![Client Directory](screenshots/ClientDirectory.png)

- ![Client Profile](screenshots/ClientProfile.png)

- ![Command Center](screenshots/CommandCenter.png)

## Features

### Client Management

- Add, view, and delete clients
- Search clients by name
- Individual client detail pages including:
  - Goals
  - Planned Workouts
  - Notes
- Avatar generation using Robohash
- Progress snapshots on dashboard

### Scheduling System

- Drag-and-drop calendar scheduling
- Create appointments by selecting time slots
- Resize appointments to adjust duration
- Edit appointment details:
  - Client
  - Service Type
  - Start/End Time
- Delete appointments with confirmation
- Color-coded events per client
- Agenda, Day, Week, and Month views

### Client Progress Dashboard

- Aggregated goal health tracking across all clients
- Visual progress bars per client
- Goal status classifications:
  - On Track
  - Watch
  - At Risk
- Watch List highlighting clients needing attention
- Quick snapshot of overall program health
- Designed to help trainers prioritize outreach and adjust programs proactively

### Goals, Tasks & To-Do Lists

- Create goals for each client
- Track progress status
  - On Track
  - In Progress
  - Needs Attention
- Task / to-do system
- Mark tasks complete
- Update or delete tasks
- Dashboard snapshot of overall goal progress
- Visual progress bars per client

### Quick Workout Builder

- Available on individual client pages
- Filter exercises by:
  - Muscle Group
  - Difficulty
  - Equipment
  - Training Type
- Fetches real exercise data from an external fitness API
- Generates a list of suggested workouts
- Ability to add exercises directly to a client's workout plan
- Double-click a workout in the planned workout list to view/edit full instructions

### Command Center Dashboard (Stretch Goal / UI Prototype)

- Trainer Dashboard for high-level business insights
- Snapshot views for:
  - Today's Sessions
  - Active Clients
  - Revenue (MTD)
  - Clients needing attention
  - Priority tasks
  - Progress signals
- Simulated frontend-driven metrics for UX prototype
- Auto-refreshes to show a dynamic state
- Designed as a future roadmap feature for analytics and reporting

## Tech Stack

### Frontend

- React
- React Router
- Material UI
- React Big Calendar (with drag-and-drop)

### Backend

- FastAPI
- PostgreSQL
- SQLAlchemy
- Docker

### Prerequisites

- Docker Desktop must be installed and running
  - Download: https://www.docker.com/products/docker-desktop
- Python 3.x installed
- Node.js installed

  > Docker is used to run the PostgreSQL database required for the backend

### Clone Repository

```bash
git clone git@ssh.gitlab.galvanize.com:natebrungardt15/coachhub.git
cd coachhub
```

### Database Setup

```bash
docker compose up -d
docker exec -i postgres_db psql -U postgres -d coachhub < data/tables.sql
```

### Environment Variables Setup

- This project requires a `.env` file in the `backend/` directory for external API access.
- The `.env` file is intentionally ignored by git to keep secrets private
- Create your `.env` file in the backend directory by copying the sample:
  - cp backend/env.sample.txt backend/.env
- Open `.env` and replace `YOUR_API_KEY_HERE` with API key from:
  - https://api-ninjas.com/

### Backend Setup

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
fastapi dev main.py
```

#### Backend will run on http://localhost:8000

- Interactive API documentation is found at http://localhost:8000/docs

### Frontend Setup

#### In Separate Terminal

```bash
cd ..
cd frontend
npm install
npm run dev
```

#### Frontend will run on http://localhost:5173/
