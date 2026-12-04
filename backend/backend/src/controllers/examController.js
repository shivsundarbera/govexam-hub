import Exam from '../models/Exam.js';
import Subject from '../models/Subject.js';
import Topic from '../models/Topic.js';
import { sendSuccess, sendError, asyncHandler } from '../utils/helpers.js';

export const getExams = asyncHandler(async (req, res) => {
  const exams = await Exam.find({ isActive: true }).sort({ name: 1 });
  sendSuccess(res, exams);
});

export const getExamBySlug = asyncHandler(async (req, res) => {
  const exam = await Exam.findOne({ slug: req.params.slug, isActive: true });
  if (!exam) return sendError(res, 'Exam not found', 404);
  sendSuccess(res, exam);
});

export const getSubjects = asyncHandler(async (req, res) => {
  const subjects = await Subject.find({ examId: req.params.id }).sort({ order: 1 });
  sendSuccess(res, subjects);
});

export const getTopics = asyncHandler(async (req, res) => {
  const topics = await Topic.find({ subjectId: req.params.id });
  sendSuccess(res, topics);
});

export const createExam = asyncHandler(async (req, res) => {
  const exam = await Exam.create(req.body);
  sendSuccess(res, exam, 201);
});

export const updateExam = asyncHandler(async (req, res) => {
  const exam = await Exam.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!exam) return sendError(res, 'Exam not found', 404);
  sendSuccess(res, exam);
});

export const deleteExam = asyncHandler(async (req, res) => {
  const exam = await Exam.findByIdAndDelete(req.params.id);
  if (!exam) return sendError(res, 'Exam not found', 404);
  sendSuccess(res, { message: 'Exam deleted' });
});

export const createSubject = asyncHandler(async (req, res) => {
  const subject = await Subject.create(req.body);
  sendSuccess(res, subject, 201);
});

export const createTopic = asyncHandler(async (req, res) => {
  const topic = await Topic.create(req.body);
  sendSuccess(res, topic, 201);
});
