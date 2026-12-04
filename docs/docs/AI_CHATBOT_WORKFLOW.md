# GovExam Hub — AI Chatbot Workflow

## Architecture

```
┌──────────┐    POST /chat/.../messages     ┌─────────────────┐
│  Client  │ ─────────────────────────────► │  Chat Controller│
└──────────┘                                └────────┬────────┘
                                                     │
                              ┌──────────────────────┼──────────────────────┐
                              ▼                      ▼                      ▼
                     ┌────────────────┐   ┌─────────────────┐   ┌──────────────────┐
                     │ Context Builder│   │ Question Search │   │ User Performance │
                     │ (exam, topic)  │   │ (relevant PYQs) │   │ (weak areas)     │
                     └───────┬────────┘   └────────┬────────┘   └────────┬─────────┘
                             │                     │                       │
                             └─────────────────────┼───────────────────────┘
                                                   ▼
                                          ┌─────────────────┐
                                          │  Prompt Builder │
                                          │  (system + user)│
                                          └────────┬────────┘
                                                   ▼
                                          ┌─────────────────┐
                                          │   OpenAI API    │
                                          │  gpt-4o-mini    │
                                          └────────┬────────┘
                                                   ▼
                                          ┌─────────────────┐
                                          │ Response Parser │
                                          │ + Save Message  │
                                          └─────────────────┘
```

## Conversation Modes

| Mode         | Purpose                                      | System Prompt Focus                    |
|-------------|----------------------------------------------|----------------------------------------|
| `general`   | Concept explanation, doubt clearing          | Teacher persona, simple language       |
| `pyq`       | Answer/discuss previous year questions       | Include PYQ context, cite sources      |
| `quiz`      | Generate practice questions                  | Structured MCQ output, difficulty mix  |
| `study_plan`| Personalized schedule                        | Use user stats, exam date, weak topics |
| `numerical` | Step-by-step math/reasoning                  | Show every calculation step            |

## Request Flow

### 1. User Sends Message

```javascript
POST /api/chat/conversations/:id/messages
{
  "content": "What is Article 370?",
  "mode": "general",
  "language": "hi",
  "context": { "examId": "...", "subjectId": "..." }
}
```

### 2. Context Building

The `ChatService.buildContext()` method gathers:

1. **User profile** — target exams, preferred language
2. **Performance data** — weak subjects/topics from `user_progress`
3. **Related PYQs** — MongoDB text search on user query (top 3 matches)
4. **Conversation history** — last 10 messages for continuity
5. **Referenced question** — if user opened chat from a specific PYQ

### 3. System Prompt Template

```
You are GovExam AI, an expert tutor for Indian government exams (UPSC, SSC, Banking, Railway, State PSC).

RULES:
- Explain concepts in simple, exam-focused language
- For numerical problems, show step-by-step solutions
- Reference relevant previous year question patterns when applicable
- Respond in {language} unless user switches language
- Never fabricate exam dates or official notifications
- If unsure, say so and suggest reliable sources

USER CONTEXT:
- Target exams: {targetExams}
- Weak areas: {weakTopics}
- Recent test score: {recentScore}

RELEVANT PYQs:
{pyqContext}

MODE: {mode}
```

### 4. OpenAI API Call

```javascript
const completion = await openai.chat.completions.create({
  model: 'gpt-4o-mini',
  messages: [
    { role: 'system', content: systemPrompt },
    ...conversationHistory,
    { role: 'user', content: userMessage }
  ],
  temperature: mode === 'quiz' ? 0.7 : 0.4,
  max_tokens: 2000,
});
```

### 5. Response Processing

- Parse structured quiz responses (JSON block detection)
- Extract LaTeX formulas for frontend rendering (KaTeX)
- Save both user and assistant messages to `chat_messages`
- Return response with metadata (sources, token count)

## Quiz Generation Flow

```
User: "Generate 5 MCQs on Indian Polity, medium difficulty"
  │
  ▼
ChatService.generateQuiz({ examId, subjectId, topicId, count: 5, difficulty: 'medium' })
  │
  ▼
OpenAI with structured output prompt → JSON array of questions
  │
  ▼
Optional: Save as temporary quiz (not in main question bank)
  │
  ▼
Return quiz object → Frontend renders interactive quiz UI
```

**Quiz JSON Schema (expected from AI):**
```json
{
  "questions": [
    {
      "questionText": "...",
      "options": [{ "id": "a", "text": "..." }],
      "correctAnswer": "a",
      "explanation": "..."
    }
  ]
}
```

## Study Plan Generation Flow

```
Input: userId, examId, examDate, hoursPerDay
  │
  ▼
Fetch user_progress → identify weak topics (accuracy < 60%)
  │
  ▼
Fetch exam syllabus structure (subjects → topics)
  │
  ▼
OpenAI generates week-by-week plan:
  - Daily topics with time allocation
  - PYQ practice schedule
  - Mock test dates
  - Revision blocks
  │
  ▼
Return structured plan → Dashboard displays calendar view
```

## Multi-Language Support

| Language Code | Language   | Implementation                          |
|--------------|------------|-----------------------------------------|
| `en`         | English    | Default                                 |
| `hi`         | Hindi      | System prompt + respond in Hindi        |
| `bn`         | Bengali    | System prompt + respond in Bengali      |
| `ta`         | Tamil      | System prompt + respond in Tamil        |
| `te`         | Telugu     | System prompt + respond in Telugu       |

Language is set per-conversation and can be changed mid-chat.

## Rate Limiting & Cost Control

- **Free users:** 20 messages/day
- **Authenticated users:** 100 messages/day
- **Admin/test accounts:** Unlimited
- Max tokens per request: 2000
- Conversation history truncated to last 10 messages for API calls

## Error Handling

| Scenario              | Behavior                                    |
|----------------------|---------------------------------------------|
| OpenAI API down      | Return friendly fallback message            |
| Rate limit hit       | 429 with retry-after header                 |
| Invalid mode         | 400 validation error                        |
| Token limit exceeded | Truncate history, retry once                |
| Content filter       | Return "I can't help with that" message     |

## Frontend Integration

```typescript
// Streaming support (optional enhancement)
const response = await fetch(`/api/chat/conversations/${id}/messages`, {
  method: 'POST',
  headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
  body: JSON.stringify({ content, mode, language }),
});

const data = await response.json();
// data.reply.content → render with Markdown + KaTeX
// data.reply.metadata.sources → show PYQ references
```

## Security

- OpenAI API key stored in server `.env` only
- User messages sanitized before storage
- No PII sent to OpenAI beyond necessary context
- Admin can view aggregated chat analytics, not individual messages (privacy)
