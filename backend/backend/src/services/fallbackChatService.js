import Question from '../models/Question.js';
import Solution from '../models/Solution.js';

const KNOWLEDGE = {
  'fundamental rights': `**Fundamental Rights (Part III, Articles 12–35)**

Indian Constitution guarantees six categories of Fundamental Rights:

1. **Right to Equality** (Art. 14–18) — equality before law, no discrimination
2. **Right to Freedom** (Art. 19–22) — speech, assembly, movement, profession
3. **Right against Exploitation** (Art. 23–24) — bans human trafficking & child labour
4. **Right to Freedom of Religion** (Art. 25–28)
5. **Cultural & Educational Rights** (Art. 29–30)
6. **Right to Constitutional Remedies** (Art. 32) — Dr. Ambedkar called it the "heart and soul"

These rights are justiciable — you can approach the Supreme Court or High Court directly.`,

  'article 370': `**Article 370** (now abrogated)

- Granted **special autonomous status** to Jammu & Kashmir
- Introduced in **1949**, operated for decades
- **Abrogated on 5 August 2019** — J&K reorganized into two UTs (J&K and Ladakh)
- Important for UPSC Polity: understand historical context, Article 35A (struck down with 370), and impact on federalism`,

  preamble: `**Preamble of the Indian Constitution**

The Preamble declares India as a **Sovereign Socialist Secular Democratic Republic** committed to **Justice, Liberty, Equality, and Fraternity**.

Key terms (42nd Amendment, 1976 added Socialist & Secular):
- **Sovereign** — independent authority
- **Democratic** — government by the people
- **Republic** — elected head of state
- **Justice** — social, economic, and political

The Preamble is **not justiciable** but is used for interpreting the Constitution.`,

  'non-cooperation': `**Non-Cooperation Movement (1920–22)**

- Launched by **Mahatma Gandhi** in September **1920**
- After Jallianwala Bagh (1919) and Rowlatt Act protests
- Goals: Swaraj, boycott of British goods, courts, and titles
- Suspended in 1922 after Chauri Chaura incident

**UPSC tip:** Link it with Khilafat Movement — Hindu-Muslim unity phase.`,

  constitution: `**Indian Constitution — Quick Overview**

- **Longest written constitution** in the world
- Adopted: **26 November 1949** | Came into force: **26 January 1950**
- **395 Articles**, 12 Schedules (originally), 22 Parts
- Borrowed from: UK (Parliament), US (Fundamental Rights), Canada (Federalism), Ireland (DPSP)

Study Part III (FR), Part IV (DPSP), and Part V (Union) thoroughly for UPSC Prelims.`,
};

function matchKnowledge(message) {
  const lower = message.toLowerCase();
  for (const [key, content] of Object.entries(KNOWLEDGE)) {
    if (lower.includes(key) || (key === 'article 370' && lower.includes('370'))) {
      return content;
    }
  }
  if (lower.includes('part iii') || lower.includes('part 3')) return KNOWLEDGE['fundamental rights'];
  if (lower.includes('preamble')) return KNOWLEDGE.preamble;
  if (lower.includes('gandhi') && lower.includes('1920')) return KNOWLEDGE['non-cooperation'];
  return null;
}

export async function generateFallbackMessage({ userMessage, mode, userContext, pyqContext, conversation }) {
  const msg = userMessage.trim();
  const lower = msg.toLowerCase();

  if (mode === 'quiz') {
    return generateFallbackQuiz(conversation?.context?.examId);
  }

  if (mode === 'study_plan') {
    return generateFallbackStudyPlan(userContext);
  }

  const knowledge = matchKnowledge(msg);
  if (knowledge) {
    return `${knowledge}\n\n---\n*Powered by GovExam built-in tutor. Add \`OPENAI_API_KEY\` in backend \`.env\` for full AI responses.*`;
  }

  if (pyqContext && pyqContext !== 'No matching PYQs found') {
    return `Here is what I found in our **Previous Year Question bank** related to your query:\n\n${pyqContext}\n\n**How to practice:**\n1. Go to **PYQ Bank** and search for similar topics\n2. Read the step-by-step solution on each question page\n3. Save difficult questions to favorites\n\n${userContext ? `\n**Your progress:**\n${userContext}` : ''}\n\n---\n*Demo mode — set \`OPENAI_API_KEY\` in \`backend/.env\` for GPT-powered answers.*`;
  }

  if (lower.match(/\d+.*%|percent|ratio|average|speed|distance/)) {
    return `**Solving numerical problems (step-by-step approach):**\n\n1. **Read carefully** — identify what is given and what is asked\n2. **Write the formula** — e.g. for percentage: Part = (Percentage/100) × Whole\n3. **Substitute values** and calculate\n4. **Check units** and reasonableness of answer\n\n**Example:** If 15% of a number is 45:\n- Number = 45 × 100/15 = **300**\n- 30% of 300 = **90**\n\nPractice more from **PYQ Bank → Quantitative Aptitude**.\n\n---\n*Demo mode — add OpenAI API key for custom step-by-step solutions.*`;
  }

  if (lower.match(/^(hi|hello|hey|namaste)/)) {
    return `Hello! I'm **GovExam AI Tutor** (demo mode).\n\nI can help you with:\n- 📚 **Concept explanations** (Polity, History, Quant)\n- 📝 **Previous year questions** from our bank\n- 📊 **Study tips** and exam strategy\n\nTry asking:\n- "Explain Fundamental Rights"\n- "What is Article 370?"\n- "Explain the Preamble"\n\n**Your progress:**\n${userContext || 'Login and practice to track progress.'}\n\n---\n*For full AI: add your OpenAI key to \`backend/.env\` as \`OPENAI_API_KEY=sk-...\` and restart the API.*`;
  }

  const questions = await Question.find({ isPublished: true })
    .limit(2)
    .select('questionText year tags')
    .populate('examId', 'name');

  const samples = questions.map((q, i) => `${i + 1}. [${q.year}] ${q.examId?.name}: ${q.questionText.slice(0, 120)}...`).join('\n');

  return `Thanks for your question about **"${msg.slice(0, 80)}${msg.length > 80 ? '...' : ''}"**.\n\nI'm running in **demo mode** (no OpenAI API key configured). Here's how I can still help:\n\n**Sample PYQs from our database:**\n${samples || 'Browse PYQ Bank for questions.'}\n\n**Suggested actions:**\n1. Visit **PYQ Bank** → filter by exam/subject\n2. Take a **Mock Test** to assess your level\n3. Check **Dashboard** for weak areas\n\n**Enable full AI chatbot:**\n\`\`\`\n# backend/.env\nOPENAI_API_KEY=sk-your-key-here\n\`\`\`\nGet a key at https://platform.openai.com/api-keys then restart: \`npm run dev\`\n\n${userContext ? `\n**Your stats:**\n${userContext}` : ''}`;
}

async function generateFallbackQuiz(examId) {
  const filter = { isPublished: true, questionType: 'mcq' };
  if (examId) filter.examId = examId;

  const questions = await Question.find(filter).limit(5).select('questionText options correctAnswer difficulty');

  if (questions.length === 0) {
    return JSON.stringify({
      questions: [
        {
          questionText: 'Which part of the Indian Constitution contains Fundamental Rights?',
          options: [
            { id: 'a', text: 'Part III' },
            { id: 'b', text: 'Part IV' },
            { id: 'c', text: 'Part V' },
            { id: 'd', text: 'Part II' },
          ],
          correctAnswer: 'a',
          explanation: 'Fundamental Rights are in Part III (Articles 12-35).',
        },
      ],
    });
  }

  const quizQuestions = await Promise.all(
    questions.map(async (q) => {
      const sol = await Solution.findOne({ questionId: q._id }).select('explanation');
      return {
        questionText: q.questionText,
        options: (q.options || []).map(({ id, text }) => ({ id, text })),
        correctAnswer: q.correctAnswer,
        explanation: sol?.explanation?.slice(0, 200) || 'See full solution in PYQ Bank.',
        difficulty: q.difficulty,
      };
    })
  );

  return `Here is a **practice quiz** from our question bank:\n\n\`\`\`json\n${JSON.stringify({ questions: quizQuestions }, null, 2)}\n\`\`\`\n\nOpen **PYQ Bank** to practice each question with detailed solutions.`;
}

function generateFallbackStudyPlan(userContext) {
  return `## 📅 4-Week Government Exam Study Plan (Demo)

${userContext ? `### Your current status\n${userContext}\n` : ''}

### Week 1 — Foundation
| Day | Focus | Hours |
|-----|-------|-------|
| Mon–Wed | Indian Polity (Constitution, FR, DPSP) | 3h |
| Thu–Fri | Modern History (Freedom struggle) | 3h |
| Sat | PYQ practice (20 questions) | 2h |
| Sun | Revision + short notes | 2h |

### Week 2 — Core subjects
- **Quantitative Aptitude** — percentages, ratios, averages (1h daily)
- **General Studies** — geography, economy basics
- **Mock Test 1** on Saturday (timed)

### Week 3 — Practice heavy
- 30 PYQs daily from **PYQ Bank**
- Weak topic revision from Dashboard analytics
- **Mock Test 2**

### Week 4 — Revision & exam readiness
- Full-length mock every 3 days
- Formula sheets + current affairs (last 6 months)
- Light revision only in final 2 days

---
*Demo plan — add \`OPENAI_API_KEY\` for a personalized AI-generated schedule based on your weak areas.*`;
}

function isValidOpenAIKey(key) {
  if (!key?.trim()) return false;
  const k = key.trim();
  return k.startsWith('sk-') && k.length > 20 && !k.includes('your-key');
}

export function isOpenAIConfigured() {
  return isValidOpenAIKey(process.env.OPENAI_API_KEY);
}
