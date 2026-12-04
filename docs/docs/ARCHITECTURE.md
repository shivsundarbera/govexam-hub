# GovExam Hub — System Architecture

## Overview

GovExam Hub is a full-stack government exam preparation platform built as a **decoupled client–server architecture**:

```
┌─────────────────────────────────────────────────────────────────────────┐
│                           CLIENT (Next.js 14)                           │
│  App Router · Tailwind CSS · React Query · Zustand · next-themes          │
├──────────────┬──────────────┬──────────────┬──────────────┬─────────────┤
│  Public      │  User        │  Mock Tests  │  AI Chat     │  Admin      │
│  Pages       │  Dashboard   │  Engine      │  Interface   │  Panel      │
└──────────────┴──────────────┴──────────────┴──────────────┴─────────────┘
                                    │
                          HTTPS / REST + JWT
                                    │
┌───────────────────────────────────▼─────────────────────────────────────┐
│                        API GATEWAY (Express.js)                         │
│  Rate limiting · CORS · Helmet · JWT auth · Role-based access           │
├──────────────┬──────────────┬──────────────┬──────────────┬─────────────┤
│  Auth        │  Questions   │  Mock Tests  │  AI Service  │  Admin      │
│  Service     │  Service     │  Service     │  (OpenAI)    │  Service    │
└──────────────┴──────────────┴──────────────┴──────────────┴─────────────┘
                                    │
                    ┌───────────────┼───────────────┐
                    ▼               ▼               ▼
              ┌──────────┐   ┌──────────┐   ┌──────────────┐
              │ MongoDB  │   │ OpenAI   │   │ File Storage │
              │ Atlas    │   │ API      │   │ (PDF uploads)│
              └──────────┘   └──────────┘   └──────────────┘
```

## Technology Stack

| Layer        | Technology                          | Purpose                          |
|-------------|--------------------------------------|----------------------------------|
| Frontend    | Next.js 14, React 18, TypeScript     | SSR, routing, SEO                |
| Styling     | Tailwind CSS, shadcn-style components| Responsive UI, dark/light mode   |
| State       | Zustand, React Query                 | Auth state, server cache         |
| Backend     | Node.js, Express 4                   | REST API                         |
| Database    | MongoDB + Mongoose                   | Document store for Q&A, users    |
| Auth        | JWT (access + refresh tokens)        | Stateless authentication         |
| AI          | OpenAI GPT-4o-mini                   | Chatbot, quiz generation         |
| Validation  | express-validator, Zod (frontend)    | Input validation                 |

## Core Modules

### 1. Question Bank Module
- CRUD for exams, subjects, topics, questions, and solutions
- Full-text search via MongoDB text indexes
- Multi-dimensional filtering (exam, year, subject, topic, difficulty)
- Rich solution content: text, LaTeX formulas, images, alternative methods

### 2. Mock Test Engine
- Test series configuration (duration, negative marking, sections)
- Server-side timer validation
- Auto-evaluation with detailed breakdown
- Rank prediction using historical percentile data

### 3. AI Chatbot Module
- Context-aware responses using RAG-lite (relevant PYQ context injected)
- Modes: explain, solve, quiz, study-plan
- Multi-language support (English + Hindi/regional via system prompts)
- Conversation history persisted per user

### 4. User & Analytics Module
- Registration, login, profile management
- Progress tracking, favorites, test history
- Performance analytics and weak-area identification

### 5. Admin Module
- Role-based access (`admin`, `moderator`, `user`)
- Bulk question upload, PDF paper management
- User management and platform analytics

## Security Architecture

```
Request → Helmet → Rate Limiter → CORS → JWT Verify → Role Check → Controller
```

- Passwords hashed with **bcrypt** (12 rounds)
- JWT access token: 15 min expiry; refresh token: 7 days (httpOnly cookie option)
- Admin routes protected by `authorize('admin', 'moderator')`
- File uploads validated (PDF only, max 10 MB)
- OpenAI API key stored server-side only

## Deployment Topology

```
                    ┌─────────────┐
                    │   Vercel    │  ← Next.js frontend
                    └──────┬──────┘
                           │
                    ┌──────▼──────┐
                    │  Railway /  │  ← Express API
                    │  Render     │
                    └──────┬──────┘
                           │
              ┌────────────┼────────────┐
              ▼            ▼            ▼
        MongoDB Atlas  OpenAI API   Cloudinary/S3
```

## Data Flow Examples

### Browse Previous Year Questions
```
User → GET /api/questions?exam=UPSC&year=2023&subject=History
     → QuestionService.buildFilter() → MongoDB aggregate
     → Paginated JSON response → React Query cache → UI render
```

### Take Mock Test
```
User → POST /api/mock-tests/:id/start → creates TestAttempt (in_progress)
     → User submits → POST /api/mock-tests/attempts/:id/submit
     → Server validates time, evaluates answers, computes score
     → Updates UserProgress, returns report with rank prediction
```

### AI Chatbot Query
```
User message → POST /api/chat/message
            → Fetch user context (recent tests, weak topics)
            → Optional: vector/search relevant PYQs
            → OpenAI chat completion with system prompt + context
            → Save ChatMessage → Stream/return response
```

## Scalability Considerations

- **Indexing**: Compound indexes on `(examId, year, subjectId, topicId)`
- **Caching**: Redis layer for hot question lists (future)
- **CDN**: Static assets and uploaded PDFs via Cloudinary/S3
- **Pagination**: Cursor-based pagination for large question sets
- **Background jobs**: Bull queue for PDF parsing and bulk imports (future)
