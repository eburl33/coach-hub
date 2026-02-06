# CoachHub - Personal Trainer Scheduling Platform

A full-stack scheduling and client-management platform designed for personal trainers to organize clients, workouts, goals, and appointments all in one place.

CoachHub was built as a portfolio-level MVP to practice building a real SaaS-style product with a modern React frontend and FastAPI backend.

## Screenshots

-

-

-

## Features

### Client Management

- Add, view, and delete clients
- Search clients by name
- Individual client detail pages including:
  - Goals
  - Workouts Planned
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
  - Start/End time
- Delete appointments with confirmation
- Color-coded events per client
- Agenda, Day, Week, and Month views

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

## This project requires a .env file in the backend/ directory for external API access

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
