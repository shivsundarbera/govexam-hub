# GovExam Hub — Database Schema

All collections use MongoDB with Mongoose ODM. Timestamps (`createdAt`, `updatedAt`) are enabled on all schemas.

---

## Entity Relationship Diagram

```
User ──────────┬──── FavoriteQuestion ──── Question
               ├──── TestAttempt ────────── MockTest
               ├──── ChatConversation
               └──── UserProgress

Exam ──── Subject ──── Topic ──── Question ──── Solution
  │                                    │
  └──── MockTest ──── TestSeries       └──── QuestionPaper (PDF)
```

---

## Collections

### users

| Field           | Type     | Description                              |
|----------------|----------|------------------------------------------|
| `_id`          | ObjectId | Primary key                              |
| `name`         | String   | Full name                                |
| `email`        | String   | Unique, indexed                          |
| `password`     | String   | bcrypt hash                              |
| `role`         | Enum     | `user`, `moderator`, `admin`             |
| `avatar`       | String   | Profile image URL                        |
| `preferredLang`| String   | `en`, `hi`, `bn`, etc.                   |
| `targetExams`  | [ObjectId]| Ref: exams                              |
| `isActive`     | Boolean  | Account status                           |
| `lastLoginAt`  | Date     | Last login timestamp                     |

**Indexes:** `{ email: 1 }` unique, `{ role: 1 }`

---

### exams

| Field         | Type     | Description                    |
|--------------|----------|--------------------------------|
| `_id`        | ObjectId | Primary key                    |
| `name`       | String   | e.g. "UPSC CSE"                |
| `slug`       | String   | URL-friendly, unique           |
| `category`   | Enum     | `upsc`, `ssc`, `banking`, `railway`, `state_psc`, `other` |
| `description`| String   | Exam overview                  |
| `icon`       | String   | Icon URL                       |
| `isActive`   | Boolean  | Visible to users               |

**Indexes:** `{ slug: 1 }` unique, `{ category: 1 }`

---

### subjects

| Field      | Type     | Description           |
|-----------|----------|-----------------------|
| `_id`     | ObjectId | Primary key           |
| `examId`  | ObjectId | Ref: exams            |
| `name`    | String   | e.g. "General Studies"|
| `slug`    | String   | URL slug              |
| `order`   | Number   | Display order         |

**Indexes:** `{ examId: 1, slug: 1 }` unique

---

### topics

| Field       | Type     | Description              |
|------------|----------|--------------------------|
| `_id`      | ObjectId | Primary key              |
| `subjectId`| ObjectId | Ref: subjects            |
| `examId`   | ObjectId | Ref: exams (denormalized)|
| `name`     | String   | e.g. "Indian History"    |
| `slug`     | String   | URL slug                 |

**Indexes:** `{ subjectId: 1 }`, `{ examId: 1, slug: 1 }`

---

### questions

| Field          | Type     | Description                              |
|---------------|----------|------------------------------------------|
| `_id`         | ObjectId | Primary key                              |
| `examId`      | ObjectId | Ref: exams                               |
| `subjectId`   | ObjectId | Ref: subjects                            |
| `topicId`     | ObjectId | Ref: topics                              |
| `year`        | Number   | Exam year (e.g. 2023)                    |
| `questionText`| String   | Question body (supports HTML/Markdown)   |
| `questionType`| Enum     | `mcq`, `numerical`, `descriptive`        |
| `options`     | Array    | `[{ id, text, isCorrect }]` for MCQ      |
| `correctAnswer`| Mixed   | Option id or numeric/string answer       |
| `difficulty`  | Enum     | `easy`, `medium`, `hard`                 |
| `marks`       | Number   | Default marks                            |
| `negativeMarks`| Number  | Negative marking value                   |
| `tags`        | [String] | Searchable tags                          |
| `paperId`     | ObjectId | Ref: question_papers (optional)          |
| `isPublished` | Boolean  | Visibility flag                          |
| `stats`       | Object   | `{ attempts, correctRate, avgTime }`     |

**Indexes:**
- `{ examId: 1, year: 1, subjectId: 1, topicId: 1, difficulty: 1 }`
- `{ questionText: 'text', tags: 'text' }` (text search)

---

### solutions

| Field              | Type     | Description                         |
|-------------------|----------|-------------------------------------|
| `_id`             | ObjectId | Primary key                         |
| `questionId`      | ObjectId | Ref: questions, unique              |
| `explanation`     | String   | Step-by-step explanation (Markdown) |
| `steps`           | Array    | `[{ order, title, content, formula }]` |
| `images`          | [String] | Diagram/image URLs                  |
| `alternativeMethods`| Array  | `[{ title, explanation }]`          |
| `videoUrl`        | String   | Optional video explanation          |
| `references`      | [String] | Source references                   |

**Indexes:** `{ questionId: 1 }` unique

---

### question_papers

| Field       | Type     | Description                    |
|------------|----------|--------------------------------|
| `_id`      | ObjectId | Primary key                    |
| `examId`   | ObjectId | Ref: exams                     |
| `year`      | Number   | Paper year                     |
| `title`    | String   | Paper title                    |
| `pdfUrl`   | String   | Uploaded PDF URL               |
| `totalQuestions`| Number| Parsed question count          |
| `uploadedBy`| ObjectId| Ref: users (admin)             |
| `parseStatus`| Enum   | `pending`, `processing`, `done`, `failed` |

---

### mock_tests

| Field            | Type     | Description                      |
|-----------------|----------|----------------------------------|
| `_id`           | ObjectId | Primary key                      |
| `title`         | String   | Test name                        |
| `examId`        | ObjectId | Ref: exams                       |
| `description`   | String   | Test description                 |
| `duration`      | Number   | Duration in minutes              |
| `totalMarks`    | Number   | Maximum marks                    |
| `negativeMarking`| Number  | e.g. 0.33 per wrong answer       |
| `questionIds`   | [ObjectId]| Ordered question list           |
| `sections`      | Array    | `[{ name, questionIds, marks }]` |
| `isPublished`   | Boolean  | Available to users               |
| `testSeriesId`  | ObjectId | Ref: test_series (optional)      |

---

### test_series

| Field       | Type     | Description              |
|------------|----------|--------------------------|
| `_id`      | ObjectId | Primary key              |
| `title`    | String   | Series name              |
| `examId`   | ObjectId | Ref: exams               |
| `mockTestIds`| [ObjectId]| Tests in series         |
| `price`    | Number   | 0 for free               |
| `isActive` | Boolean  |                          |

---

### test_attempts

| Field          | Type     | Description                        |
|---------------|----------|------------------------------------|
| `_id`         | ObjectId | Primary key                        |
| `userId`      | ObjectId | Ref: users                         |
| `mockTestId`  | ObjectId | Ref: mock_tests                    |
| `status`      | Enum     | `in_progress`, `submitted`, `expired`|
| `startedAt`   | Date     | Start timestamp                    |
| `submittedAt` | Date     | Submit timestamp                   |
| `answers`     | Array    | `[{ questionId, answer, isCorrect, timeSpent }]` |
| `score`       | Number   | Final score                        |
| `accuracy`    | Number   | Percentage correct                 |
| `rank`        | Number   | Predicted/actual rank              |
| `percentile`  | Number   | Percentile score                   |
| `analysis`    | Object   | `{ subjectWise, topicWise, weakAreas }` |

**Indexes:** `{ userId: 1, mockTestId: 1 }`, `{ mockTestId: 1, score: -1 }`

---

### favorite_questions

| Field        | Type     | Description    |
|-------------|----------|----------------|
| `userId`    | ObjectId | Ref: users     |
| `questionId`| ObjectId | Ref: questions |

**Indexes:** `{ userId: 1, questionId: 1 }` unique

---

### user_progress

| Field           | Type     | Description                    |
|----------------|----------|--------------------------------|
| `userId`       | ObjectId | Ref: users, unique             |
| `examId`       | ObjectId | Ref: exams                     |
| `questionsAttempted`| Number| Total attempted               |
| `questionsCorrect`| Number | Total correct                  |
| `testsCompleted`| Number  | Mock tests finished            |
| `studyStreak`  | Number   | Consecutive days               |
| `subjectStats` | Array    | `[{ subjectId, attempted, correct, accuracy }]` |
| `topicStats`   | Array    | `[{ topicId, attempted, correct, accuracy }]` |
| `lastActiveAt` | Date     |                                |

---

### chat_conversations

| Field       | Type     | Description              |
|------------|----------|--------------------------|
| `_id`      | ObjectId | Primary key              |
| `userId`   | ObjectId | Ref: users               |
| `title`    | String   | Auto-generated title     |
| `mode`     | Enum     | `general`, `pyq`, `quiz`, `study_plan` |
| `language` | String   | Conversation language    |
| `messages` | Array    | Embedded or ref to messages |
| `context`  | Object   | `{ examId, topicId, relatedQuestionIds }` |

---

### chat_messages

| Field            | Type     | Description           |
|-----------------|----------|-----------------------|
| `_id`           | ObjectId | Primary key           |
| `conversationId`| ObjectId | Ref: chat_conversations |
| `role`          | Enum     | `user`, `assistant`, `system` |
| `content`       | String   | Message text          |
| `metadata`      | Object   | `{ tokens, model, sources }` |

---

### analytics_events (Admin)

| Field      | Type     | Description              |
|-----------|----------|--------------------------|
| `event`   | String   | Event name               |
| `userId`  | ObjectId | Optional user ref        |
| `payload` | Object   | Event data               |
| `timestamp`| Date    | Event time               |

**Indexes:** `{ event: 1, timestamp: -1 }`
