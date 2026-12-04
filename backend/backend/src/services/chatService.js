import OpenAI from 'openai';
import createGeminiClient from './geminiClient.js';
import Question from '../models/Question.js';
import UserProgress from '../models/UserProgress.js';
import Exam from '../models/Exam.js';
import {
  generateFallbackMessage,
  isOpenAIConfigured,
} from './fallbackChatService.js';

let openaiClient = null;
function getLLM() {
  if (openaiClient) return openaiClient;

  // Prefer OpenAI when a valid key is present
  if (isOpenAIConfigured()) {
    openaiClient = new OpenAI({ apiKey: process.env.OPENAI_API_KEY.trim() });
    return openaiClient;
  }

  // If OPENAI_API_KEY looks like a Google API key (or GEMINI_API_KEY provided), try Gemini
  const geminiKey = process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY;
  const gemini = createGeminiClient(geminiKey);
  if (gemini) {
    openaiClient = gemini;
    return openaiClient;
  }

  return null;
}

const LANGUAGE_MAP = {
  en: 'English',
  hi: 'Hindi',
  bn: 'Bengali',
  ta: 'Tamil',
  te: 'Telugu',
};

const buildSystemPrompt = ({ mode, language, userContext, pyqContext }) => {
  const langName = LANGUAGE_MAP[language] || 'English';

  return `You are GovExam AI, an expert tutor for Indian government exams (UPSC, SSC, Banking, Railway, State PSC).

RULES:
- Explain concepts in simple, exam-focused language
- For numerical problems, show step-by-step solutions with clear calculations
- Reference relevant previous year question patterns when applicable
- Respond in ${langName} unless the user switches language
- Never fabricate exam dates or official notifications
- If unsure, say so and suggest reliable sources
- Use Markdown for formatting. Use LaTeX for math formulas (e.g. $E=mc^2$)

USER CONTEXT:
${userContext}

RELEVANT PREVIOUS YEAR QUESTIONS:
${pyqContext}

MODE: ${mode}
${mode === 'quiz' ? 'When generating quizzes, include a JSON block with the quiz structure.' : ''}
${mode === 'study_plan' ? 'Generate a structured week-by-week study plan with daily topics and mock test schedule.' : ''}`;
};

export const chatService = {
  async buildUserContext(userId) {
    const progress = await UserProgress.findOne({ userId }).populate('examId', 'name');
    if (!progress) return '- New user, no performance data yet';

    const weakTopics = progress.topicStats
      ?.filter((t) => t.accuracy < 60 && t.attempted >= 3)
      .map((t) => `Topic accuracy: ${t.accuracy}%`)
      .slice(0, 5)
      .join('\n');

    return `- Questions attempted: ${progress.questionsAttempted}
- Accuracy: ${progress.questionsAttempted ? Math.round((progress.questionsCorrect / progress.questionsAttempted) * 100) : 0}%
- Tests completed: ${progress.testsCompleted}
- Study streak: ${progress.studyStreak} days
- Weak areas: ${weakTopics || 'None identified yet'}`;
  },

  async searchRelevantPYQs(query, examId, limit = 3) {
    const filter = { isPublished: true, $text: { $search: query } };
    if (examId) filter.examId = examId;

    try {
      const questions = await Question.find(filter, { score: { $meta: 'textScore' } })
        .sort({ score: { $meta: 'textScore' } })
        .limit(limit)
        .select('questionText year difficulty tags');

      return questions
        .map((q, i) => `${i + 1}. [${q.year}] ${q.questionText.slice(0, 200)}... (${q.difficulty})`)
        .join('\n');
    } catch {
      const questions = await Question.find({ isPublished: true, ...(examId && { examId }) })
        .limit(limit)
        .select('questionText year difficulty');
      return questions.map((q, i) => `${i + 1}. [${q.year}] ${q.questionText.slice(0, 200)}...`).join('\n');
    }
  },

  async sendMessage({ conversation, userMessage, userId }) {
    const userContext = await this.buildUserContext(userId);
    const pyqContext = await this.searchRelevantPYQs(
      userMessage,
      conversation.context?.examId
    );

    const openai = getLLM();
    if (!openai) {
      const content = await generateFallbackMessage({
        userMessage,
        mode: conversation.mode,
        userContext,
        pyqContext: pyqContext || 'No matching PYQs found',
        conversation,
      });
      return {
        content,
        metadata: { model: 'govexam-demo', sources: pyqContext ? ['pyq-bank'] : [] },
      };
    }

    const systemPrompt = buildSystemPrompt({
      mode: conversation.mode,
      language: conversation.language,
      userContext,
      pyqContext: pyqContext || 'No matching PYQs found',
    });

    const history = conversation.messages.slice(-10).map((m) => ({
      role: m.role,
      content: m.content,
    }));

    try {
      const completion = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: systemPrompt },
          ...history,
          { role: 'user', content: userMessage },
        ],
        temperature: conversation.mode === 'quiz' ? 0.7 : 0.4,
        max_tokens: 2000,
      });

      const content = completion.choices[0]?.message?.content || 'Sorry, I could not generate a response.';
      return {
        content,
        metadata: {
          model: completion.model,
          tokens: completion.usage?.total_tokens,
          sources: [],
        },
      };
    } catch (err) {
      console.error('OpenAI error, using fallback:', err.message);
      const content = await generateFallbackMessage({
        userMessage,
        mode: conversation.mode,
        userContext,
        pyqContext: pyqContext || 'No matching PYQs found',
        conversation,
      });
      return {
        content: `${content}\n\n---\n*Note: OpenAI request failed (${err.message}). Showing built-in tutor response.*`,
        metadata: { model: 'govexam-demo-fallback', sources: ['pyq-bank'] },
      };
    }
  },

  async generateQuiz({ examId, subjectId, topicId, count = 5, difficulty = 'medium' }) {
    const openai = getLLM();
    if (!openai) {
      const filter = { isPublished: true, questionType: 'mcq' };
      if (examId) filter.examId = examId;
      const questions = await Question.find(filter).limit(count).select('questionText options correctAnswer');
      if (questions.length === 0) {
        return {
          questions: [
            {
              questionText: 'Which part of the Indian Constitution deals with Fundamental Rights?',
              options: [
                { id: 'a', text: 'Part III' },
                { id: 'b', text: 'Part IV' },
                { id: 'c', text: 'Part V' },
                { id: 'd', text: 'Part II' },
              ],
              correctAnswer: 'a',
              explanation: 'Part III (Articles 12-35) covers Fundamental Rights.',
            },
          ],
        };
      }
      return {
        questions: questions.map((q) => ({
          questionText: q.questionText,
          options: (q.options || []).map(({ id, text }) => ({ id, text })),
          correctAnswer: q.correctAnswer,
          explanation: 'See PYQ Bank for full solution.',
        })),
      };
    }

    let examName = 'General';
    if (examId) {
      const exam = await Exam.findById(examId);
      examName = exam?.name || examName;
    }

    const prompt = `Generate ${count} MCQ questions for ${examName} exam.
Difficulty: ${difficulty}
${subjectId ? `Subject ID context: ${subjectId}` : ''}
${topicId ? `Topic ID context: ${topicId}` : ''}

Return ONLY valid JSON in this format:
{
  "questions": [
    {
      "questionText": "...",
      "options": [{"id": "a", "text": "..."}, {"id": "b", "text": "..."}, {"id": "c", "text": "..."}, {"id": "d", "text": "..."}],
      "correctAnswer": "a",
      "explanation": "..."
    }
  ]
}`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      response_format: { type: 'json_object' },
    });

    return JSON.parse(completion.choices[0].message.content);
  },

  async generateStudyPlan({ userId, examId, examDate, hoursPerDay }) {
    const openai = getLLM();
    if (!openai) {
      const userContext = await this.buildUserContext(userId);
      const plan = await generateFallbackMessage({
        userMessage: 'study plan',
        mode: 'study_plan',
        userContext,
        pyqContext: '',
        conversation: {},
      });
      return { plan };
    }

    const progress = await UserProgress.findOne({ userId });
    const weakAreas = progress?.topicStats?.filter((t) => t.accuracy < 60) || [];

    const prompt = `Create a personalized study plan for Indian government exam preparation.
Exam date: ${examDate}
Hours per day: ${hoursPerDay}
Weak areas: ${weakAreas.map((w) => `accuracy ${w.accuracy}%`).join(', ') || 'none identified'}

Return a structured plan with weekly breakdown, daily topics, PYQ practice, and mock test schedule in Markdown format.`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.5,
      max_tokens: 2000,
    });

    return { plan: completion.choices[0].message.content };
  },
};

export const mockTestService = {
  async evaluateAttempt(attempt, mockTest) {
    const questions = await Question.find({ _id: { $in: mockTest.questionIds } });
    const questionMap = new Map(questions.map((q) => [q._id.toString(), q]));

    let score = 0;
    let correct = 0;
    let total = mockTest.questionIds.length;
    const subjectStats = {};
    const topicStats = {};

    for (const ans of attempt.answers) {
      const question = questionMap.get(ans.questionId.toString());
      if (!question) continue;

      const isCorrect = String(ans.answer) === String(question.correctAnswer);
      ans.isCorrect = isCorrect;

      if (isCorrect) {
        score += question.marks;
        correct++;
      } else if (ans.answer) {
        score -= mockTest.negativeMarking;
      }

      const subKey = question.subjectId.toString();
      if (!subjectStats[subKey]) subjectStats[subKey] = { correct: 0, total: 0 };
      subjectStats[subKey].total++;
      if (isCorrect) subjectStats[subKey].correct++;

      if (question.topicId) {
        const topKey = question.topicId.toString();
        if (!topicStats[topKey]) topicStats[topKey] = { correct: 0, total: 0 };
        topicStats[topKey].total++;
        if (isCorrect) topicStats[topKey].correct++;
      }
    }

    const accuracy = total ? Math.round((correct / total) * 100) : 0;

    const allAttempts = await (await import('../models/TestAttempt.js')).default
      .find({ mockTestId: mockTest._id, status: 'submitted' })
      .sort({ score: -1 })
      .select('score userId');

    const betterCount = allAttempts.filter((a) => a.score > score).length;
    const percentile = allAttempts.length
      ? Math.round(((allAttempts.length - betterCount) / allAttempts.length) * 100)
      : 100;

    const weakAreas = Object.entries(topicStats)
      .filter(([, s]) => s.total >= 1 && s.correct / s.total < 0.5)
      .map(([id]) => id);

    return {
      score: Math.max(0, score),
      accuracy,
      rank: betterCount + 1,
      percentile,
      analysis: {
        subjectWise: Object.entries(subjectStats).map(([subjectId, s]) => ({
          subjectId,
          correct: s.correct,
          total: s.total,
        })),
        topicWise: Object.entries(topicStats).map(([topicId, s]) => ({
          topicId,
          correct: s.correct,
          total: s.total,
        })),
        weakAreas,
      },
    };
  },
};
