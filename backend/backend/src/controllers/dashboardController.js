import User from '../models/User.js';
import Question from '../models/Question.js';
import MockTest from '../models/MockTest.js';
import TestAttempt from '../models/TestAttempt.js';
import UserProgress from '../models/UserProgress.js';
import QuestionPaper from '../models/QuestionPaper.js';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { sendSuccess, sendError, asyncHandler, getPagination, buildPaginationMeta } from '../utils/helpers.js';
import { parsePdfPaper } from '../services/pdfParserService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadDir = path.join(__dirname, '../../uploads/papers');

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: uploadDir,
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname.replace(/\s+/g, '-')}`);
  },
});

export const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') cb(null, true);
    else cb(new Error('Only PDF files allowed'));
  },
});

export const getDashboardStats = asyncHandler(async (req, res) => {
  const progress = await UserProgress.findOne({ userId: req.user._id });
  const recentTests = await TestAttempt.find({
    userId: req.user._id,
    status: 'submitted',
  })
    .sort({ submittedAt: -1 })
    .limit(5)
    .populate('mockTestId', 'title');

  sendSuccess(res, {
    progress: progress || { questionsAttempted: 0, testsCompleted: 0, studyStreak: 0 },
    recentTests,
  });
});

export const getProgress = asyncHandler(async (req, res) => {
  const progress = await UserProgress.findOne({ userId: req.user._id })
    .populate('subjectStats.subjectId', 'name')
    .populate('topicStats.topicId', 'name');
  sendSuccess(res, progress || {});
});

export const getRecommendations = asyncHandler(async (req, res) => {
  const progress = await UserProgress.findOne({ userId: req.user._id });
  const weakTopics = progress?.topicStats?.filter((t) => t.accuracy < 60) || [];

  sendSuccess(res, {
    weakAreas: weakTopics,
    suggestions: [
      'Practice more PYQs in weak topics',
      'Take a full-length mock test this week',
      'Review solutions for incorrectly answered questions',
    ],
  });
});

export const getAdminOverview = asyncHandler(async (req, res) => {
  const [users, questions, tests, attempts, papers] = await Promise.all([
    User.countDocuments(),
    Question.countDocuments(),
    TestAttempt.countDocuments({ status: 'submitted' }),
    TestAttempt.countDocuments(),
    QuestionPaper.countDocuments(),
  ]);

  sendSuccess(res, { users, questions, testsSubmitted: tests, totalAttempts: attempts, papers });
});

export const getUsers = asyncHandler(async (req, res) => {
  const users = await User.find().select('-password').sort({ createdAt: -1 }).limit(100);
  sendSuccess(res, users);
});

export const updateUserRole = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndUpdate(req.params.id, { role: req.body.role }, { new: true });
  if (!user) return sendError(res, 'User not found', 404);
  sendSuccess(res, user);
});

export const updateUserStatus = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndUpdate(req.params.id, { isActive: req.body.isActive }, { new: true });
  if (!user) return sendError(res, 'User not found', 404);
  sendSuccess(res, user);
});

export const uploadPaper = asyncHandler(async (req, res) => {
  if (!req.file) return sendError(res, 'PDF file required', 400);
  if (!req.body.examId || !req.body.year) {
    return sendError(res, 'examId and year are required', 400);
  }

  const paper = await QuestionPaper.create({
    examId: req.body.examId,
    year: parseInt(req.body.year, 10),
    title: req.body.title || req.file.originalname,
    pdfUrl: `/uploads/papers/${req.file.filename}`,
    uploadedBy: req.user._id,
    parseStatus: 'pending',
  });

  sendSuccess(res, paper, 201);
});

export const parsePaper = asyncHandler(async (req, res) => {
  const paper = await QuestionPaper.findById(req.params.id);
  if (!paper) return sendError(res, 'Paper not found', 404);

  const { subjectId, topicId } = req.body;
  if (!subjectId) return sendError(res, 'subjectId is required for parsing', 400);

  paper.parseStatus = 'processing';
  await paper.save();

  try {
    const filePath = path.join(uploadDir, path.basename(paper.pdfUrl));
    const questionDocs = await parsePdfPaper({
      filePath,
      examId: paper.examId,
      subjectId,
      topicId,
      year: paper.year,
      paperId: paper._id,
    });

    if (questionDocs.length === 0) {
      paper.parseStatus = 'failed';
      await paper.save();
      return sendError(
        res,
        'No questions detected in PDF. Ensure numbered MCQs with (a)(b)(c)(d) options.',
        422,
        'PARSE_FAILED'
      );
    }

    const created = await Question.insertMany(questionDocs);
    paper.parseStatus = 'done';
    paper.totalQuestions = created.length;
    await paper.save();

    sendSuccess(res, {
      paper,
      questionsCreated: created.length,
      questions: created.slice(0, 5),
    });
  } catch (err) {
    paper.parseStatus = 'failed';
    await paper.save();
    throw err;
  }
});

export const getPapers = asyncHandler(async (req, res) => {
  const papers = await QuestionPaper.find()
    .populate('examId', 'name')
    .populate('uploadedBy', 'name')
    .sort({ createdAt: -1 });
  sendSuccess(res, papers);
});

export const deletePaper = asyncHandler(async (req, res) => {
  const paper = await QuestionPaper.findById(req.params.id);
  if (!paper) return sendError(res, 'Paper not found', 404);

  const filename = path.basename(paper.pdfUrl);
  const filePath = path.join(uploadDir, filename);
  if (fs.existsSync(filePath)) fs.unlinkSync(filePath);

  await QuestionPaper.findByIdAndDelete(req.params.id);
  sendSuccess(res, { message: 'Paper deleted' });
});

export const getQuestionStats = asyncHandler(async (req, res) => {
  const byExam = await Question.aggregate([
    { $group: { _id: '$examId', count: { $sum: 1 } } },
  ]);
  sendSuccess(res, { byExam, total: await Question.countDocuments() });
});

export const getAdminQuestions = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = {};
  if (req.query.exam) filter.examId = req.query.exam;
  if (req.query.published === 'false') filter.isPublished = false;

  const [questions, total] = await Promise.all([
    Question.find(filter)
      .populate('examId', 'name')
      .populate('subjectId', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Question.countDocuments(filter),
  ]);

  sendSuccess(res, questions, 200, buildPaginationMeta(page, limit, total));
});

export const getAdminMockTests = asyncHandler(async (req, res) => {
  const tests = await MockTest.find()
    .populate('examId', 'name')
    .sort({ createdAt: -1 });
  sendSuccess(res, tests);
});

export const deleteMockTest = asyncHandler(async (req, res) => {
  await MockTest.findByIdAndDelete(req.params.id);
  sendSuccess(res, { message: 'Mock test deleted' });
});

export const publishQuestions = asyncHandler(async (req, res) => {
  const { ids } = req.body;
  if (!ids?.length) return sendError(res, 'Question IDs required', 400);

  const result = await Question.updateMany(
    { _id: { $in: ids } },
    { isPublished: true }
  );

  sendSuccess(res, { modified: result.modifiedCount });
});
