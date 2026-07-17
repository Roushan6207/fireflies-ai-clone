# Fireflies.ai Clone — Meeting Notes & Transcription Platform

> A functional clone of the Fireflies.ai meeting assistant, built as a full-stack SDE internship assignment.

[![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=next.js)](https://nextjs.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115-green?logo=fastapi)](https://fastapi.tiangolo.com)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)](https://www.typescriptlang.org)
[![SQLite](https://img.shields.io/badge/SQLite-3-blue?logo=sqlite)](https://www.sqlite.org)

---

## 🚀 Quick Start

### Prerequisites
- Node.js 20+
- Python 3.11+

### Frontend

```bash
cd frontend
npm install
npm run dev
# → http://localhost:3000
```

### Backend

```bash
cd backend

# Create and activate virtual environment
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # Mac/Linux

# Install dependencies
pip install -r requirements.txt

# Seed the database
python seed.py

# Start the server
uvicorn app.main:app --reload
# → http://localhost:8000
# → http://localhost:8000/docs  (interactive API docs)
```

---

## 🏗️ Architecture Overview

```
Fireflies.ai Clone/
├── frontend/          # Next.js 15 App Router (TypeScript)
│   ├── app/           # Routes (App Router)
│   ├── components/    # Reusable UI components
│   ├── lib/           # API client, utils, constants
│   ├── types/         # Shared TypeScript types
│   └── providers/     # ThemeProvider
│
└── backend/           # FastAPI + SQLAlchemy + SQLite
    ├── app/
    │   ├── models/    # SQLAlchemy ORM models
    │   ├── schemas/   # Pydantic request/response schemas
    │   ├── routers/   # FastAPI route handlers
    │   └── main.py    # App entry point
    └── seed.py        # Database seeder
```

### Design Decisions

- **App Router**: Used Next.js 15 App Router with route groups `(dashboard)` to share layout without affecting URLs
- **Server vs Client Components**: Layout shell components (Sidebar, Navbar) are Client Components for interactivity; page shells are Server Components for SEO
- **SQLAlchemy over raw SQL**: Provides type safety, relationship management, and prevents SQL injection
- **JSON stored in TEXT columns**: `key_points` and `decisions` are stored as JSON strings with property accessors — keeps schema simple while retaining list semantics
- **Pydantic Settings**: Environment variables are validated at startup, failing fast on misconfiguration

---

## 🗄️ Database Schema

```
users
  id, name, email (UNIQUE), avatar_url, created_at

meetings
  id, title, date, duration_seconds, host_id → users.id
  status (processing|ready|failed), source (zoom|google_meet|teams|upload|other)
  audio_url, created_at

meeting_participants
  id, meeting_id → meetings.id, user_id → users.id
  name, email, is_host

transcript_entries
  id, meeting_id → meetings.id, speaker_name, speaker_id → users.id
  text, start_time (float), end_time (float), sequence (int)

summaries
  id, meeting_id → meetings.id (UNIQUE)
  overview (TEXT), key_points (JSON TEXT), decisions (JSON TEXT)
  created_at

action_items
  id, meeting_id → meetings.id, text, assignee_name
  assignee_id → users.id, due_date (DATE), is_completed, created_at

topics
  id, name (UNIQUE), color (hex)

meeting_topics  [junction]
  meeting_id → meetings.id, topic_id → topics.id
```

---

## 📡 API Overview

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health check |
| GET | `/api/meetings` | List meetings (search, sort, filter) |
| GET | `/api/meetings/{id}` | Meeting detail |
| GET | `/api/meetings/{id}/transcript` | Full transcript |
| GET | `/api/meetings/{id}/summary` | AI summary + key points |
| GET | `/api/meetings/{id}/action-items` | Action items list |
| PATCH | `/api/meetings/{id}/action-items/{item_id}` | Toggle action item |
| GET | `/api/search?q=...` | Global search |

Interactive docs: `http://localhost:8000/docs`

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend Framework | Next.js 15 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 |
| Component Library | shadcn/ui |
| Icons | Lucide React |
| Animations | Framer Motion |
| HTTP Client | Axios |
| Theme | next-themes |
| Backend Framework | FastAPI |
| ORM | SQLAlchemy 2.0 |
| Database | SQLite |
| Validation | Pydantic v2 |
| AI (Phase 3) | Groq API |

---

## 📦 Deployment

- **Frontend**: Vercel — `vercel --prod` from `frontend/`
- **Backend**: Render — `uvicorn app.main:app --host 0.0.0.0 --port $PORT`

### Environment Variables

**Frontend** (`.env.local`):
```
NEXT_PUBLIC_API_URL=https://your-backend.onrender.com
```

**Backend** (`.env`):
```
DATABASE_URL=sqlite:///./fireflies.db
GROQ_API_KEY=gsk_...
ALLOWED_ORIGINS=https://your-frontend.vercel.app
```

---

## ✅ Assumptions

1. Authentication is mocked — the app assumes a default logged-in user (Alex Johnson)
2. Real audio transcription is out of scope — transcript data is seeded/mocked
3. Real-time bot joining calls is a "Coming Soon" placeholder
4. SQLite is used for local development; for production, PostgreSQL would be preferred

---

## 📝 Phase Completion

- [x] Phase 1: Architecture, Foundation, Database, Layout, Seed Data
- [ ] Phase 2: Meetings Library, Meeting Detail, Transcript View, Search
- [ ] Phase 3: AI Summaries (Groq), Action Items, Export
- [ ] Phase 4: Polish, Deployment, Testing
