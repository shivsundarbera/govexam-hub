import ExternalResource from '../models/ExternalResource.js';
import QuestionPaper from '../models/QuestionPaper.js';
import SyncJob from '../models/SyncJob.js';
import Exam from '../models/Exam.js';

const PDF_REGEX = /href=["']([^"']+\.pdf[^"']*)["']/gi;
const LINK_REGEX = /href=["'](https?:\/\/[^"']+)["']/gi;

async function fetchHtml(url) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'GovExamHub/1.0 (Educational; +https://govexam-hub.local)',
        Accept: 'text/html,application/xhtml+xml',
      },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.text();
  } finally {
    clearTimeout(timeout);
  }
}

function extractPdfLinks(html, baseUrl) {
  const links = new Set();
  let match;
  while ((match = PDF_REGEX.exec(html)) !== null) {
    let href = match[1];
    if (href.startsWith('/')) {
      const base = new URL(baseUrl);
      href = `${base.origin}${href}`;
    } else if (!href.startsWith('http')) {
      href = new URL(href, baseUrl).href;
    }
    links.add(href.split('?')[0]);
  }
  return [...links];
}

function resolveExamForSource(source) {
  const cat = source.examCategories?.[0];
  const map = {
    upsc: 'upsc-cse',
    ssc: 'ssc-cgl',
    banking: 'ibps-po',
    railway: 'rrb-ntpc',
  };
  return Exam.findOne({ slug: map[cat] || 'upsc-cse' });
}

export const syncService = {
  async syncSource(sourceId, userId) {
    const source = await ExternalResource.findById(sourceId);
    if (!source) throw new Error('Source not found');
    if (!source.syncEnabled && !source.syncUrl) {
      throw new Error('Sync not enabled for this source');
    }

    const job = await SyncJob.create({
      sourceId: source._id,
      sourceName: source.title,
      status: 'running',
      logs: [`Started sync for ${source.title}`],
    });

    try {
      const syncUrl = source.syncUrl || source.url;
      const html = await fetchHtml(syncUrl);
      const pdfLinks = extractPdfLinks(html, syncUrl);
      const exam = await resolveExamForSource(source);
      let imported = 0;

      job.logs.push(`Found ${pdfLinks.length} PDF link(s)`);

      for (const pdfUrl of pdfLinks.slice(0, 10)) {
        const exists = await QuestionPaper.findOne({ pdfUrl });
        if (exists) continue;

        const yearMatch = pdfUrl.match(/20\d{2}/);
        await QuestionPaper.create({
          examId: exam?._id,
          year: yearMatch ? parseInt(yearMatch[0], 10) : new Date().getFullYear(),
          title: `${source.title} — ${pdfUrl.split('/').pop()}`,
          pdfUrl,
          uploadedBy: userId,
          parseStatus: 'pending',
        });
        imported++;
      }

      source.lastSyncedAt = new Date();
      await source.save();

      job.status = 'completed';
      job.papersFound = pdfLinks.length;
      job.questionsImported = imported;
      job.completedAt = new Date();
      job.logs.push(`Registered ${imported} new paper(s) for review`);
      await job.save();

      return job;
    } catch (err) {
      job.status = 'failed';
      job.error = err.message;
      job.completedAt = new Date();
      job.logs.push(`Error: ${err.message}`);
      await job.save();
      throw err;
    }
  },

  async syncAll(userId) {
    const sources = await ExternalResource.find({ syncEnabled: true, isActive: true });
    const results = [];
    for (const source of sources) {
      try {
        const job = await this.syncSource(source._id, userId);
        results.push({ source: source.title, status: 'completed', job });
      } catch (err) {
        results.push({ source: source.title, status: 'failed', error: err.message });
      }
    }
    return results;
  },

  scheduleAutoSync() {
    const intervalMs = parseInt(process.env.SYNC_INTERVAL_MS || '86400000', 10);
    if (process.env.ENABLE_AUTO_SYNC !== 'true') return;

    setInterval(async () => {
      try {
        const admin = await (await import('../models/User.js')).default.findOne({ role: 'admin' });
        if (admin) await this.syncAll(admin._id);
        console.log('[Sync] Auto-sync completed');
      } catch (err) {
        console.error('[Sync] Auto-sync failed:', err.message);
      }
    }, intervalMs);

    console.log(`[Sync] Auto-sync scheduled every ${intervalMs / 3600000}h`);
  },
};

export const questionBankService = {
  async getStats() {
    const Question = (await import('../models/Question.js')).default;
    const [totalQuestions, totalExams, totalPapers, totalMockTests, byExam, byYear] = await Promise.all([
      Question.countDocuments({ isPublished: true }),
      Exam.countDocuments({ isActive: true }),
      QuestionPaper.countDocuments(),
      (await import('../models/MockTest.js')).default.countDocuments({ isPublished: true }),
      Question.aggregate([
        { $match: { isPublished: true } },
        { $group: { _id: '$examId', count: { $sum: 1 } } },
        { $lookup: { from: 'exams', localField: '_id', foreignField: '_id', as: 'exam' } },
        { $unwind: '$exam' },
        { $project: { name: '$exam.name', category: '$exam.category', count: 1 } },
        { $sort: { count: -1 } },
      ]),
      Question.aggregate([
        { $match: { isPublished: true } },
        { $group: { _id: '$year', count: { $sum: 1 } } },
        { $sort: { _id: -1 } },
        { $limit: 10 },
      ]),
    ]);

    return {
      totalQuestions,
      totalExams,
      totalPapers,
      totalMockTests,
      targetQuestions: 10000,
      byExam,
      byYear,
    };
  },

  async getTopicWiseBank(examId) {
    const Question = (await import('../models/Question.js')).default;
    const filter = { isPublished: true };
    if (examId) filter.examId = examId;

    return Question.aggregate([
      { $match: filter },
      {
        $group: {
          _id: { topicId: '$topicId', subjectId: '$subjectId' },
          count: { $sum: 1 },
          easy: { $sum: { $cond: [{ $eq: ['$difficulty', 'easy'] }, 1, 0] } },
          medium: { $sum: { $cond: [{ $eq: ['$difficulty', 'medium'] }, 1, 0] } },
          hard: { $sum: { $cond: [{ $eq: ['$difficulty', 'hard'] }, 1, 0] } },
        },
      },
      { $lookup: { from: 'topics', localField: '_id.topicId', foreignField: '_id', as: 'topic' } },
      { $lookup: { from: 'subjects', localField: '_id.subjectId', foreignField: '_id', as: 'subject' } },
      { $unwind: { path: '$topic', preserveNullAndEmptyArrays: true } },
      { $unwind: { path: '$subject', preserveNullAndEmptyArrays: true } },
      {
        $project: {
          topicName: { $ifNull: ['$topic.name', 'General'] },
          subjectName: { $ifNull: ['$subject.name', 'General'] },
          count: 1,
          easy: 1,
          medium: 1,
          hard: 1,
        },
      },
      { $sort: { count: -1 } },
    ]);
  },

  async getOrCreateDailyQuiz(dateStr) {
    const DailyQuiz = (await import('../models/DailyQuiz.js')).default;
    const Question = (await import('../models/Question.js')).default;

    let quiz = await DailyQuiz.findOne({ date: dateStr, isPublished: true })
      .populate('questionIds', 'questionText difficulty year')
      .populate('examId', 'name');

    if (quiz) return quiz;

    const questions = await Question.aggregate([
      { $match: { isPublished: true, questionType: 'mcq' } },
      { $sample: { size: 10 } },
    ]);

    if (questions.length === 0) return null;

    quiz = await DailyQuiz.create({
      date: dateStr,
      title: `Daily Quiz — ${dateStr}`,
      questionIds: questions.map((q) => q._id),
      duration: 15,
    });

    return DailyQuiz.findById(quiz._id)
      .populate('questionIds', 'questionText difficulty year options')
      .populate('examId', 'name');
  },

  async getPapersByExam(examId, year) {
    const filter = {};
    if (examId) filter.examId = examId;
    if (year) filter.year = parseInt(year, 10);

    return QuestionPaper.find(filter)
      .populate('examId', 'name slug')
      .sort({ year: -1, createdAt: -1 });
  },
};
