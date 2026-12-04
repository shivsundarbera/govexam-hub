import Question from '../models/Question.js';
import Solution from '../models/Solution.js';
import FavoriteQuestion from '../models/FavoriteQuestion.js';
import { sendSuccess, sendError, asyncHandler, getPagination, buildPaginationMeta } from '../utils/helpers.js';
import {
  assertSolutionAccess,
  incrementSolutionUsage,
  trimSolution,
  loadUserWithMembership,
} from '../services/membershipService.js';

export const getQuestions = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = { isPublished: true };

  if (req.query.exam) filter.examId = req.query.exam;
  if (req.query.year) filter.year = parseInt(req.query.year);
  if (req.query.subject) filter.subjectId = req.query.subject;
  if (req.query.topic) filter.topicId = req.query.topic;
  if (req.query.difficulty) filter.difficulty = req.query.difficulty;
  if (req.query.type) filter.questionType = req.query.type;

  const sort = req.query.sort === 'year' ? { year: -1 } : { createdAt: -1 };

  const [questions, total] = await Promise.all([
    Question.find(filter)
      .populate('examId', 'name slug')
      .populate('subjectId', 'name slug')
      .populate('topicId', 'name slug')
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .select('-correctAnswer'),
    Question.countDocuments(filter),
  ]);

  sendSuccess(res, questions, 200, buildPaginationMeta(page, limit, total));
});

export const searchQuestions = asyncHandler(async (req, res) => {
  const { q } = req.query;
  if (!q) return sendError(res, 'Search query required', 400);

  const { page, limit, skip } = getPagination(req.query);

  try {
    const filter = { isPublished: true, $text: { $search: q } };
    const [questions, total] = await Promise.all([
      Question.find(filter, { score: { $meta: 'textScore' } })
        .sort({ score: { $meta: 'textScore' } })
        .skip(skip)
        .limit(limit)
        .populate('examId', 'name')
        .select('-correctAnswer'),
      Question.countDocuments(filter),
    ]);
    sendSuccess(res, questions, 200, buildPaginationMeta(page, limit, total));
  } catch {
    const questions = await Question.find({
      isPublished: true,
      questionText: { $regex: q, $options: 'i' },
    })
      .limit(limit)
      .select('-correctAnswer');
    sendSuccess(res, questions);
  }
});

export const getQuestion = asyncHandler(async (req, res) => {
  const question = await Question.findById(req.params.id)
    .populate('examId', 'name slug')
    .populate('subjectId', 'name')
    .populate('topicId', 'name');

  if (!question) return sendError(res, 'Question not found', 404);

  const data = question.toObject();
  delete data.correctAnswer;
  sendSuccess(res, data);
});

export const getSolution = asyncHandler(async (req, res) => {
  const solution = await Solution.findOne({ questionId: req.params.id });
  if (!solution) return sendError(res, 'Solution not found', 404);

  let user = req.user;
  if (user) user = await loadUserWithMembership(user._id);

  const access = await assertSolutionAccess(user);
  if (access.full) {
    if (user) await incrementSolutionUsage(user);
    return sendSuccess(res, { ...solution.toObject(), locked: false });
  }

  sendSuccess(res, trimSolution(solution));
});

export const toggleFavorite = asyncHandler(async (req, res) => {
  const existing = await FavoriteQuestion.findOne({
    userId: req.user._id,
    questionId: req.params.id,
  });

  if (existing) {
    await existing.deleteOne();
    return sendSuccess(res, { favorited: false });
  }

  await FavoriteQuestion.create({ userId: req.user._id, questionId: req.params.id });
  sendSuccess(res, { favorited: true });
});

export const getFavorites = asyncHandler(async (req, res) => {
  const favorites = await FavoriteQuestion.find({ userId: req.user._id })
    .populate({
      path: 'questionId',
      populate: [{ path: 'examId', select: 'name' }, { path: 'subjectId', select: 'name' }],
    })
    .sort({ createdAt: -1 });

  sendSuccess(res, favorites.map((f) => f.questionId));
});

export const createQuestion = asyncHandler(async (req, res) => {
  const question = await Question.create(req.body);
  sendSuccess(res, question, 201);
});

export const updateQuestion = asyncHandler(async (req, res) => {
  const question = await Question.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!question) return sendError(res, 'Question not found', 404);
  sendSuccess(res, question);
});

export const deleteQuestion = asyncHandler(async (req, res) => {
  await Question.findByIdAndDelete(req.params.id);
  await Solution.deleteOne({ questionId: req.params.id });
  sendSuccess(res, { message: 'Question deleted' });
});

export const upsertSolution = asyncHandler(async (req, res) => {
  const solution = await Solution.findOneAndUpdate(
    { questionId: req.body.questionId },
    req.body,
    { upsert: true, new: true }
  );
  sendSuccess(res, solution);
});
