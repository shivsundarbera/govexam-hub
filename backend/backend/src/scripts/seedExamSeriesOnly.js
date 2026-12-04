/**
 * Add only the 200 MCQ exam-series questions + 4 mock tests (no full DB wipe).
 * Run: npm run seed:exam-series
 */
import dotenv from 'dotenv';
import connectDB from '../config/db.js';
import Exam from '../models/Exam.js';
import Subject from '../models/Subject.js';
import Topic from '../models/Topic.js';
import Question from '../models/Question.js';
import MockTest from '../models/MockTest.js';
import { buildMockTestDoc } from './seedGenerators.js';
import {
  createExamSeriesQuestionDocs,
  EXAM_SERIES_MOCK_CONFIGS,
} from './seedExamSeries200.js';
import { fileURLToPath } from 'url';
import path from 'path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '../../.env') });

const seedExamSeriesOnly = async () => {
  await connectDB();

  const titles = EXAM_SERIES_MOCK_CONFIGS.map((c) => c.title);
  await MockTest.deleteMany({ title: { $in: titles } });
  await Question.deleteMany({ tags: 'exam-series' });

  const upsc = await Exam.findOne({ category: 'upsc' });
  const ssc = await Exam.findOne({ category: 'ssc' });
  if (!upsc) throw new Error('Run full seed first — UPSC exam not found.');

  const subjects = await Subject.find({ examId: upsc._id });
  const subjectsBySlug = Object.fromEntries(subjects.map((s) => [s.slug, s]));
  const topic = (await Topic.findOne({ examId: upsc._id })) || (await Topic.findOne());

  const examSeriesQuestionIds = {};
  for (const config of EXAM_SERIES_MOCK_CONFIGS) {
    const docs = createExamSeriesQuestionDocs({
      partKey: config.partKey,
      examId: upsc._id,
      subjectsBySlug,
      defaultTopicId: topic._id,
    });
    const created = await Question.insertMany(docs);
    examSeriesQuestionIds[config.partKey] = created.map((q) => q._id);
  }

  const mockDocs = EXAM_SERIES_MOCK_CONFIGS.map((config) => {
    const exam = config.category === 'ssc' && ssc ? ssc : upsc;
    return buildMockTestDoc(config, exam._id, examSeriesQuestionIds[config.partKey]);
  });

  await MockTest.insertMany(mockDocs);
  console.log(`Added ${mockDocs.length} exam-series mock tests (200 MCQs total).`);
  process.exit(0);
};

seedExamSeriesOnly().catch((err) => {
  console.error(err);
  process.exit(1);
});
