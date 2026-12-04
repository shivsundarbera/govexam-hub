# GovExam Hub

A modern, full-stack government exam preparation platform with previous year questions, detailed solutions, AI tutoring, mock tests, and admin management.

## Features

- **PYQ Bank** — Filter by exam, year, subject, topic, difficulty; full-text search
- **Detailed Solutions** — Step-by-step explanations, formulas, alternative methods
- **AI Tutor** — OpenAI-powered chatbot (explain, solve, quiz, study plan; multi-language)
- **Mock Tests** — Timed tests, auto-evaluation, rank prediction, performance reports
- **User Dashboard** — Progress tracking, favorites, test history
- **Admin Panel** — Manage content, users, PDF uploads, analytics
- **Dark/Light Mode** — System-aware theme toggle

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14, React, TypeScript, Tailwind CSS |
| Backend | Node.js, Express 4 |
| Database | MongoDB, Mongoose |
| Auth | JWT |
| AI | OpenAI GPT-4o-mini |

## Project Structure

```
govexam-hub/
├── docs/           # Architecture, schema, API, chatbot workflow
├── backend/        # Express API server
└── frontend/       # Next.js web app
```

See [docs/FOLDER_STRUCTURE.md](docs/FOLDER_STRUCTURE.md) for the complete layout.

## Prerequisites

- Node.js 18+
- MongoDB (local or [MongoDB Atlas](https://www.mongodb.com/atlas))
- OpenAI API key (optional — chatbot falls back gracefully without it)

## Quick Start

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your MongoDB URI, JWT secrets, and OpenAI key

npm run seed    # Load sample exams, questions, mock test, users
npm run dev     # Start API on http://localhost:5000
```

### 2. Frontend

```bash
cd frontend
npm install
cp .env.local.example .env.local

npm run dev     # Start app on http://localhost:3000
```

### 3. Demo Accounts (after seed)

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@govexam.com | admin123 |
| Student | student@govexam.com | student123 |

## Documentation

- [System Architecture](docs/ARCHITECTURE.md)
- [Database Schema](docs/DATABASE_SCHEMA.md)
- [API Endpoints](docs/API_ENDPOINTS.md)
- [AI Chatbot Workflow](docs/AI_CHATBOT_WORKFLOW.md)
- [Folder Structure](docs/FOLDER_STRUCTURE.md)
- [Deployment Guide](docs/DEPLOYMENT.md)

## API Health Check

```bash
curl http://localhost:5000/api/health
```

## Environment Variables

### Backend (`backend/.env`)

| Variable | Description |
|----------|-------------|
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Access token secret |
| `JWT_REFRESH_SECRET` | Refresh token secret |
| `OPENAI_API_KEY` | OpenAI API key for chatbot |
| `CLIENT_URL` | Frontend URL for CORS |
| `PORT` | API port (default 5000) |

### Frontend (`frontend/.env.local`)

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_API_URL` | Backend API base URL |

## License

MIT — Built for government exam aspirants.
