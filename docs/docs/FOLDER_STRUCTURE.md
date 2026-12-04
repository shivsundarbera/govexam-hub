# GovExam Hub — Folder Structure

```
govexam-hub/
├── docs/
│   ├── ARCHITECTURE.md          # System architecture & deployment
│   ├── DATABASE_SCHEMA.md       # MongoDB collections & indexes
│   ├── API_ENDPOINTS.md         # REST API reference
│   └── AI_CHATBOT_WORKFLOW.md   # AI chatbot flow & prompts
│
├── backend/
│   ├── package.json
│   ├── .env.example
│   ├── uploads/
│   │   └── papers/              # PDF uploads (admin)
│   └── src/
│       ├── server.js            # Express app entry point
│       ├── config/
│       │   └── db.js            # MongoDB connection
│       ├── models/
│       │   ├── User.js
│       │   ├── Exam.js
│       │   ├── Subject.js
│       │   ├── Topic.js
│       │   ├── Question.js
│       │   ├── Solution.js
│       │   ├── MockTest.js
│       │   ├── TestAttempt.js
│       │   ├── FavoriteQuestion.js
│       │   ├── UserProgress.js
│       │   ├── ChatConversation.js
│       │   └── QuestionPaper.js
│       ├── controllers/
│       │   ├── authController.js
│       │   ├── examController.js
│       │   ├── questionController.js
│       │   ├── mockTestController.js
│       │   ├── chatController.js
│       │   └── dashboardController.js
│       ├── routes/
│       │   ├── authRoutes.js
│       │   ├── examRoutes.js
│       │   ├── subjectRoutes.js
│       │   ├── topicRoutes.js
│       │   ├── questionRoutes.js
│       │   ├── mockTestRoutes.js
│       │   ├── chatRoutes.js
│       │   ├── dashboardRoutes.js
│       │   └── adminRoutes.js
│       ├── middleware/
│       │   ├── auth.js          # JWT protect & authorize
│       │   └── validate.js      # Validation & error handler
│       ├── services/
│       │   └── chatService.js   # OpenAI + mock test evaluation
│       ├── utils/
│       │   ├── helpers.js
│       │   └── jwt.js
│       └── scripts/
│           └── seed.js          # Sample data seeder
│
└── frontend/
    ├── package.json
    ├── .env.local.example
    ├── next.config.js
    ├── tailwind.config.js
    ├── tsconfig.json
    └── src/
        ├── app/
        │   ├── layout.tsx       # Root layout + theme
        │   ├── page.tsx         # Landing page
        │   ├── globals.css
        │   ├── login/page.tsx
        │   ├── register/page.tsx
        │   ├── questions/
        │   │   ├── page.tsx     # PYQ listing + filters
        │   │   └── [id]/page.tsx # Question detail + solution
        │   ├── mock-tests/
        │   │   ├── page.tsx     # Test listing
        │   │   ├── [id]/page.tsx # Live test interface
        │   │   └── report/[attemptId]/page.tsx
        │   ├── chat/page.tsx    # AI tutor
        │   ├── dashboard/page.tsx
        │   └── admin/page.tsx
        ├── components/
        │   ├── Navbar.tsx
        │   ├── Footer.tsx
        │   ├── ThemeProvider.tsx
        │   ├── ThemeToggle.tsx
        │   ├── Badge.tsx
        │   ├── QuestionCard.tsx
        │   └── ChatInterface.tsx
        └── lib/
            ├── api.ts           # API client
            ├── store.ts         # Zustand auth store
            └── utils.ts         # Helpers & constants
```

## Frontend Pages Summary

| Route | Component | Description |
|-------|-----------|-------------|
| `/` | HomePage | Hero, features, stats |
| `/questions` | QuestionsPage | Filterable PYQ bank |
| `/questions/[id]` | QuestionDetailPage | Question + solution |
| `/mock-tests` | MockTestsPage | Available tests |
| `/mock-tests/[id]` | MockTestPage | Timed test UI |
| `/mock-tests/report/[id]` | TestReportPage | Score & analysis |
| `/chat` | ChatPage | AI tutor interface |
| `/dashboard` | DashboardPage | User progress |
| `/admin` | AdminPage | Admin analytics |
| `/login` | LoginPage | Authentication |
| `/register` | RegisterPage | Registration |

## Backend API Modules

| Module | Route Prefix | Key Files |
|--------|-------------|-----------|
| Auth | `/api/auth` | authController, jwt utils |
| Exams | `/api/exams` | examController, Exam model |
| Questions | `/api/questions` | questionController, Question/Solution |
| Mock Tests | `/api/mock-tests` | mockTestController, chatService |
| Chat | `/api/chat` | chatController, chatService |
| Dashboard | `/api/dashboard` | dashboardController |
| Admin | `/api/admin` | dashboardController (admin ops) |
