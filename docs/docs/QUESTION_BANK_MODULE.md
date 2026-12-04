# Question Bank Module

## Features

| Feature | Endpoint / Page | Description |
|---------|-----------------|-------------|
| Bank statistics | `GET /api/question-bank/stats` | Total questions, exams, papers, progress to 10K |
| Topic-wise bank | `GET /api/question-bank/topics` | Questions grouped by subject/topic with difficulty split |
| Daily quiz | `GET /api/question-bank/daily-quiz` | Auto-generated 10 MCQs per day |
| External resources | `GET /api/question-bank/resources` | Official + platform links (Testbook, UPSC, SSC, etc.) |
| Previous papers | `GET /api/question-bank/papers` | PDF papers by exam and year |
| Revision list | `GET /api/question-bank/revision` | Bookmarked questions (auth required) |
| Auto-sync | `POST /api/question-bank/sync` | Scrape official sites for new PDFs (admin) |

## Frontend Pages

- `/question-bank` — Hub with stats, topic bank, quick links
- `/daily-quiz` — Daily 10-question practice
- `/resources` — Official sources and mock test platforms
- `/questions` — Searchable PYQ bank (existing)

## Auto-Sync Pipeline

```
Admin triggers sync OR ENABLE_AUTO_SYNC=true (daily cron)
  → For each ExternalResource with syncEnabled
  → Fetch official website HTML
  → Extract PDF links via regex
  → Register new QuestionPaper records (parseStatus: pending)
  → Admin parses PDFs via Admin → PDF Papers
```

### Enable scheduled sync

```env
ENABLE_AUTO_SYNC=true
SYNC_INTERVAL_MS=86400000
```

## Supported Exam Categories

UPSC, SSC, Banking, Railway, State PSC, Defence (CDS), Teaching (CTET), and more.

## Scaling to 10,000+ Questions

1. Run `npm run seed` for sample data
2. Admin → PDF Papers → upload + parse official PYQs
3. Admin → trigger **Sync Official Sources**
4. Bulk import via `POST /api/admin/questions/bulk` (JSON array)
5. AI-generated questions via AI Tutor → Quiz mode

## External Platforms (Seeded)

**Mock Tests:** Testbook, Oliveboard, Adda247, BYJU'S Exam Prep, ixamBee, FreeJobAlert

**Official:** SSC (ssc.gov.in), UPSC (upsc.gov.in), NTA (nta.ac.in)

**PYQ Sources:** BankersAdda, Jagran Josh, Testbook PYQ section
