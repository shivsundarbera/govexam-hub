# GovExam Hub — API Endpoints

Base URL: `http://localhost:5000/api`

Authentication: `Authorization: Bearer <access_token>`

---

## Auth

| Method | Endpoint              | Auth | Description                |
|--------|----------------------|------|----------------------------|
| POST   | `/auth/register`     | No   | Register new user          |
| POST   | `/auth/login`        | No   | Login, returns JWT         |
| POST   | `/auth/refresh`      | No   | Refresh access token       |
| POST   | `/auth/logout`       | Yes  | Invalidate refresh token   |
| GET    | `/auth/me`           | Yes  | Get current user profile   |
| PUT    | `/auth/profile`      | Yes  | Update profile             |
| PUT    | `/auth/password`     | Yes  | Change password            |

---

## Exams & Taxonomy

| Method | Endpoint                    | Auth | Description              |
|--------|----------------------------|------|--------------------------|
| GET    | `/exams`                   | No   | List all exams           |
| GET    | `/exams/:slug`             | No   | Get exam by slug         |
| GET    | `/exams/:id/subjects`      | No   | Subjects for an exam     |
| GET    | `/subjects/:id/topics`       | No   | Topics for a subject     |

---

## Questions (PYQ)

| Method | Endpoint                    | Auth | Description              |
|--------|----------------------------|------|--------------------------|
| GET    | `/questions`               | No   | List/filter questions    |
| GET    | `/questions/search`        | No   | Full-text search         |
| GET    | `/questions/:id`           | No   | Single question          |
| GET    | `/questions/:id/solution`  | No   | Solution for question    |
| POST   | `/questions/:id/favorite`  | Yes  | Toggle favorite          |
| GET    | `/questions/favorites`     | Yes  | User's favorite questions|

**Query params for GET `/questions`:**
- `exam`, `year`, `subject`, `topic`, `difficulty`, `type`
- `page`, `limit`, `sort` (year, difficulty, popularity)

---

## Mock Tests

| Method | Endpoint                              | Auth | Description            |
|--------|--------------------------------------|------|------------------------|
| GET    | `/mock-tests`                        | No   | List published tests   |
| GET    | `/mock-tests/:id`                    | No   | Test details (no answers) |
| POST   | `/mock-tests/:id/start`              | Yes  | Start test attempt     |
| GET    | `/mock-tests/attempts/:attemptId`    | Yes  | Get attempt state      |
| PUT    | `/mock-tests/attempts/:attemptId/answer` | Yes | Save answer       |
| POST   | `/mock-tests/attempts/:attemptId/submit` | Yes | Submit & evaluate  |
| GET    | `/mock-tests/attempts/:attemptId/report` | Yes | Detailed report    |
| GET    | `/mock-tests/history`                | Yes  | User test history      |

---

## Test Series

| Method | Endpoint                    | Auth | Description              |
|--------|----------------------------|------|--------------------------|
| GET    | `/test-series`             | No   | List test series         |
| GET    | `/test-series/:id`         | No   | Series with mock tests   |

---

## AI Chatbot

| Method | Endpoint                    | Auth | Description              |
|--------|----------------------------|------|--------------------------|
| GET    | `/chat/conversations`      | Yes  | List user conversations  |
| POST   | `/chat/conversations`      | Yes  | Create new conversation  |
| GET    | `/chat/conversations/:id`  | Yes  | Get conversation + msgs  |
| POST   | `/chat/conversations/:id/messages` | Yes | Send message & get AI reply |
| DELETE | `/chat/conversations/:id`  | Yes  | Delete conversation      |
| POST   | `/chat/generate-quiz`      | Yes  | AI-generated quiz        |
| POST   | `/chat/study-plan`         | Yes  | Personalized study plan  |

**POST `/chat/conversations/:id/messages` body:**
```json
{
  "content": "Explain the Preamble of the Indian Constitution",
  "mode": "general",
  "language": "en",
  "context": { "examId": "...", "questionId": "..." }
}
```

---

## User Dashboard

| Method | Endpoint                    | Auth | Description              |
|--------|----------------------------|------|--------------------------|
| GET    | `/dashboard/stats`         | Yes  | Overview statistics      |
| GET    | `/dashboard/progress`      | Yes  | Subject/topic progress   |
| GET    | `/dashboard/analytics`     | Yes  | Performance charts data  |
| GET    | `/dashboard/recommendations`| Yes | Weak areas & suggestions |

---

## Admin

All admin routes require `role: admin` or `moderator`.

### Exams & Taxonomy

| Method | Endpoint                    | Auth  | Description             |
|--------|----------------------------|-------|-------------------------|
| POST   | `/admin/exams`             | Admin | Create exam             |
| PUT    | `/admin/exams/:id`         | Admin | Update exam             |
| DELETE | `/admin/exams/:id`         | Admin | Delete exam             |
| POST   | `/admin/subjects`          | Admin | Create subject          |
| POST   | `/admin/topics`            | Admin | Create topic            |

### Questions & Solutions

| Method | Endpoint                    | Auth  | Description             |
|--------|----------------------------|-------|-------------------------|
| POST   | `/admin/questions`         | Admin | Create question         |
| PUT    | `/admin/questions/:id`     | Admin | Update question         |
| DELETE | `/admin/questions/:id`     | Admin | Delete question         |
| POST   | `/admin/questions/bulk`    | Admin | Bulk import (JSON/CSV)  |
| POST   | `/admin/solutions`         | Admin | Create/update solution  |
| POST   | `/admin/papers/upload`     | Admin | Upload PDF paper        |
| GET    | `/admin/papers`            | Admin | List uploaded papers    |

### Mock Tests & Users

| Method | Endpoint                    | Auth  | Description             |
|--------|----------------------------|-------|-------------------------|
| POST   | `/admin/mock-tests`        | Admin | Create mock test        |
| PUT    | `/admin/mock-tests/:id`    | Admin | Update mock test        |
| GET    | `/admin/users`             | Admin | List users              |
| PUT    | `/admin/users/:id/role`    | Admin | Change user role        |
| PUT    | `/admin/users/:id/status`  | Admin | Activate/deactivate     |

### Analytics

| Method | Endpoint                    | Auth  | Description             |
|--------|----------------------------|-------|-------------------------|
| GET    | `/admin/analytics/overview`| Admin | Platform stats          |
| GET    | `/admin/analytics/users`   | Admin | User growth             |
| GET    | `/admin/analytics/questions`| Admin| Question bank stats     |
| DELETE | `/admin/papers/:id`     | Admin | Delete paper            |
| POST   | `/admin/papers/:id/parse` | Admin | Parse PDF → draft questions |
| POST   | `/admin/questions/publish` | Admin | Bulk publish draft questions |
| GET    | `/admin/questions`      | Admin | List all questions (incl. drafts) |
| GET    | `/admin/mock-tests`     | Admin | List all mock tests     |
| DELETE | `/admin/mock-tests/:id` | Admin | Delete mock test        |

---

## Standard Response Format

**Success:**
```json
{
  "success": true,
  "data": { ... },
  "pagination": { "page": 1, "limit": 20, "total": 150, "pages": 8 }
}
```

**Error:**
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid email format",
    "details": []
  }
}
```

## HTTP Status Codes

| Code | Usage                          |
|------|--------------------------------|
| 200  | Success                        |
| 201  | Created                        |
| 400  | Validation error               |
| 401  | Unauthorized                   |
| 403  | Forbidden (insufficient role)  |
| 404  | Not found                      |
| 429  | Rate limit exceeded            |
| 500  | Server error                   |
