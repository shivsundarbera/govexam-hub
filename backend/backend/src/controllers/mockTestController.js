import MockTest from '../models/MockTest.js';
import TestAttempt from '../models/TestAttempt.js';
import Question from '../models/Question.js';
import UserProgress from '../models/UserProgress.js';
import { mockTestService } from '../services/chatService.js';
import { sendSuccess, sendError, asyncHandler } from '../utils/helpers.js';
import { assertMockTestAccess, incrementMockTestUsage } from '../services/membershipService.js';

export const getMockTests = asyncHandler(async (req, res) => {
  const filter = { isPublished: true };
  if (req.query.exam) filter.examId = req.query.exam;
  if (req.query.category) filter.category = req.query.category;
  if (req.query.stage) filter.stage = req.query.stage;

  const tests = await MockTest.find(filter)
    .populate('examId', 'name slug category')
    .sort({ category: 1, stage: 1 })
    .lean();

  const result = tests.map((t) => ({
    ...t,
    questionCount: t.questionIds?.length || 0,
    sectionCount: t.sections?.length || 0,
    questionIds: undefined,
    sections: t.sections?.map((s) => ({ name: s.name, questionCount: s.questionIds?.length || 0, marks: s.marks })),
  }));

  sendSuccess(res, result);
});

export const getMockTest = asyncHandler(async (req, res) => {
  const test = await MockTest.findById(req.params.id).populate('examId', 'name slug');
  if (!test) return sendError(res, 'Mock test not found', 404);
  sendSuccess(res, { ...test.toObject(), questionCount: test.questionIds.length });
});

export const startTest = asyncHandler(async (req, res) => {
  const mockTest = await MockTest.findById(req.params.id);
  if (!mockTest?.isPublished) return sendError(res, 'Test not available', 404);

  let attempt = await TestAttempt.findOne({
    userId: req.user._id,
    mockTestId: mockTest._id,
    status: 'in_progress',
  });

  if (!attempt) {
    const access = await assertMockTestAccess(req.user);
    if (!access.ok) {
      return sendError(res, access.message, 403, access.code, [{ membership: access.membership }]);
    }
  }

  let created = false;

  if (!attempt) {
    attempt = await TestAttempt.create({
      userId: req.user._id,
      mockTestId: mockTest._id,
    });
    await incrementMockTestUsage(req.user);
    created = true;
  }

  const questions = await Question.find({ _id: { $in: mockTest.questionIds } })
    .select('-correctAnswer -options.isCorrect');

  const orderMap = new Map(mockTest.questionIds.map((id, i) => [id.toString(), i]));
  questions.sort((a, b) => (orderMap.get(a._id.toString()) ?? 0) - (orderMap.get(b._id.toString()) ?? 0));

  sendSuccess(res, {
    attempt,
    questions,
    duration: mockTest.duration,
    sections: mockTest.sections?.map((s) => ({
      name: s.name,
      questionCount: s.questionIds?.length || 0,
    })),
  }, created ? 201 : 200);
});

export const saveAnswer = asyncHandler(async (req, res) => {
  const { questionId, answer, timeSpent } = req.body;
  const attempt = await TestAttempt.findOne({
    _id: req.params.attemptId,
    userId: req.user._id,
    status: 'in_progress',
  });
  if (!attempt) return sendError(res, 'Attempt not found', 404);

  const idx = attempt.answers.findIndex((a) => a.questionId.toString() === questionId);
  if (idx >= 0) {
    attempt.answers[idx] = { questionId, answer, timeSpent };
  } else {
    attempt.answers.push({ questionId, answer, timeSpent });
  }
  await attempt.save();
  sendSuccess(res, attempt);
});

export const submitTest = asyncHandler(async (req, res) => {
  const attempt = await TestAttempt.findOne({
    _id: req.params.attemptId,
    userId: req.user._id,
    status: 'in_progress',
  });
  if (!attempt) return sendError(res, 'Attempt not found', 404);

  const mockTest = await MockTest.findById(attempt.mockTestId);
  const evaluation = await mockTestService.evaluateAttempt(attempt, mockTest);

  attempt.status = 'submitted';
  attempt.submittedAt = new Date();
  attempt.score = evaluation.score;
  attempt.accuracy = evaluation.accuracy;
  attempt.rank = evaluation.rank;
  attempt.percentile = evaluation.percentile;
  attempt.analysis = evaluation.analysis;
  await attempt.save();

  await UserProgress.findOneAndUpdate(
    { userId: req.user._id },
    {
      $inc: { testsCompleted: 1, questionsAttempted: mockTest.questionIds.length },
      lastActiveAt: new Date(),
    },
    { upsert: true }
  );

  sendSuccess(res, attempt);
});

export const getReport = asyncHandler(async (req, res) => {
  const attempt = await TestAttempt.findOne({
    _id: req.params.attemptId,
    userId: req.user._id,
    status: 'submitted',
  }).populate('mockTestId', 'title totalMarks duration');

  if (!attempt) return sendError(res, 'Report not found', 404);
  sendSuccess(res, attempt);
});

export const getHistory = asyncHandler(async (req, res) => {
  const history = await TestAttempt.find({
    userId: req.user._id,
    status: 'submitted',
  })
    .populate('mockTestId', 'title examId duration')
    .sort({ submittedAt: -1 })
    .limit(20);

  sendSuccess(res, history);
});

export const createMockTest = asyncHandler(async (req, res) => {
  const test = await MockTest.create(req.body);
  sendSuccess(res, test, 201);
});

export const updateMockTest = asyncHandler(async (req, res) => {
  const test = await MockTest.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!test) return sendError(res, 'Mock test not found', 404);
  sendSuccess(res, test);
});
