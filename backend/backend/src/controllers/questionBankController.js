import ExternalResource from '../models/ExternalResource.js';
import SyncJob from '../models/SyncJob.js';
import { questionBankService, syncService } from '../services/questionBankService.js';
import { sendSuccess, sendError, asyncHandler } from '../utils/helpers.js';
import { getDailyQuizLimit, loadUserWithMembership } from '../services/membershipService.js';

export const getBankStats = asyncHandler(async (req, res) => {
  const stats = await questionBankService.getStats();
  sendSuccess(res, stats);
});

export const getTopicBank = asyncHandler(async (req, res) => {
  const data = await questionBankService.getTopicWiseBank(req.query.exam);
  sendSuccess(res, data);
});

export const getDailyQuiz = asyncHandler(async (req, res) => {
  const dateStr = req.query.date || new Date().toISOString().slice(0, 10);
  const quiz = await questionBankService.getOrCreateDailyQuiz(dateStr);
  if (!quiz) return sendError(res, 'No questions available for daily quiz', 404);

  let user = req.user;
  if (user) user = await loadUserWithMembership(user._id);

  const limit = getDailyQuizLimit(user);
  const totalQuestions = quiz.questionIds?.length || 0;
  const data = quiz.toObject ? quiz.toObject() : { ...quiz };

  if (limit !== -1 && totalQuestions > limit) {
    data.questionIds = data.questionIds.slice(0, limit);
    data.totalQuestions = totalQuestions;
    data.limited = true;
    data.upgradeMessage = `Free plan includes ${limit} questions. Upgrade for the full ${totalQuestions}-question quiz.`;
  } else {
    data.limited = false;
    data.totalQuestions = totalQuestions;
  }

  sendSuccess(res, data);
});

export const getResources = asyncHandler(async (req, res) => {
  const filter = { isActive: true };
  if (req.query.category) filter.category = req.query.category;
  if (req.query.exam) filter.examCategories = req.query.exam;

  const resources = await ExternalResource.find(filter).sort({ order: 1, title: 1 });
  sendSuccess(res, resources);
});

export const getPapers = asyncHandler(async (req, res) => {
  const papers = await questionBankService.getPapersByExam(req.query.exam, req.query.year);
  sendSuccess(res, papers);
});

export const getRevisionList = asyncHandler(async (req, res) => {
  const FavoriteQuestion = (await import('../models/FavoriteQuestion.js')).default;
  const favorites = await FavoriteQuestion.find({ userId: req.user._id })
    .populate({
      path: 'questionId',
      populate: [
        { path: 'examId', select: 'name' },
        { path: 'subjectId', select: 'name' },
        { path: 'topicId', select: 'name' },
      ],
    })
    .sort({ updatedAt: -1 })
    .limit(50);

  sendSuccess(res, favorites.map((f) => f.questionId).filter(Boolean));
});

export const triggerSync = asyncHandler(async (req, res) => {
  const { sourceId } = req.body;
  if (sourceId) {
    const job = await syncService.syncSource(sourceId, req.user._id);
    return sendSuccess(res, job);
  }
  const results = await syncService.syncAll(req.user._id);
  sendSuccess(res, results);
});

export const getSyncJobs = asyncHandler(async (req, res) => {
  const jobs = await SyncJob.find().sort({ createdAt: -1 }).limit(20);
  sendSuccess(res, jobs);
});

export const createResource = asyncHandler(async (req, res) => {
  const resource = await ExternalResource.create(req.body);
  sendSuccess(res, resource, 201);
});

export const updateResource = asyncHandler(async (req, res) => {
  const resource = await ExternalResource.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!resource) return sendError(res, 'Resource not found', 404);
  sendSuccess(res, resource);
});
