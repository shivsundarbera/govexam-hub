import dotenv from 'dotenv';
import connectDB from '../config/db.js';
import User from '../models/User.js';
import Exam from '../models/Exam.js';
import Subject from '../models/Subject.js';
import Topic from '../models/Topic.js';
import Question from '../models/Question.js';
import MockTest from '../models/MockTest.js';
import ExternalResource from '../models/ExternalResource.js';
import DailyQuiz from '../models/DailyQuiz.js';
import {
  generateQuestionsForExam,
  MOCK_TEST_CONFIGS,
  buildMockTestDoc,
} from './seedGenerators.js';
import { createMixedQuestionDocs } from './seedMixedMcqs.js';
import {
  createExamSeriesQuestionDocs,
  EXAM_SERIES_MOCK_CONFIGS,
} from './seedExamSeries200.js';

import { fileURLToPath } from 'url';
import path from 'path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '../../.env') });

const seed = async () => {
  await connectDB();

  await Promise.all([
    User.deleteMany({}),
    Exam.deleteMany({}),
    Subject.deleteMany({}),
    Topic.deleteMany({}),
    Question.deleteMany({}),
    MockTest.deleteMany({}),
    ExternalResource.deleteMany({}),
    DailyQuiz.deleteMany({}),
  ]);

  await User.create({
    name: 'Admin User',
    email: 'admin@govexam.com',
    password: 'admin123',
    role: 'admin',
  });

  await User.create({
    name: 'Demo Student',
    email: 'student@govexam.com',
    password: 'student123',
    role: 'user',
  });

  const exams = await Exam.insertMany([
    { name: 'UPSC CSE', slug: 'upsc-cse', category: 'upsc', description: 'Union Public Service Commission Civil Services Examination' },
    { name: 'SSC CGL', slug: 'ssc-cgl', category: 'ssc', description: 'Staff Selection Commission Combined Graduate Level' },
    { name: 'IBPS PO', slug: 'ibps-po', category: 'banking', description: 'Institute of Banking Personnel Selection Probationary Officer' },
    { name: 'RRB NTPC', slug: 'rrb-ntpc', category: 'railway', description: 'Railway Recruitment Board NTPC' },
    { name: 'CDS', slug: 'cds', category: 'defence', description: 'Combined Defence Services Examination' },
    { name: 'CTET', slug: 'ctet', category: 'teaching', description: 'Central Teacher Eligibility Test' },
  ]);

  const examByCategory = Object.fromEntries(exams.map((e) => [e.category, e]));

  const subjectDefs = [
    { exam: 'upsc', name: 'General Studies', slug: 'general-studies' },
    { exam: 'upsc', name: 'Indian Polity', slug: 'indian-polity' },
    { exam: 'ssc', name: 'Quantitative Aptitude', slug: 'quantitative-aptitude' },
    { exam: 'ssc', name: 'Reasoning', slug: 'reasoning' },
    { exam: 'banking', name: 'Banking Awareness', slug: 'banking-awareness' },
    { exam: 'banking', name: 'Quantitative Aptitude', slug: 'banking-quant' },
    { exam: 'railway', name: 'General Science', slug: 'general-science' },
    { exam: 'railway', name: 'Mathematics', slug: 'railway-math' },
    { exam: 'defence', name: 'Mathematics', slug: 'defence-math' },
    { exam: 'teaching', name: 'Child Development', slug: 'child-development' },
  ];

  const subjects = [];
  for (const def of subjectDefs) {
    const exam = examByCategory[def.exam];
    subjects.push(await Subject.create({ examId: exam._id, name: def.name, slug: def.slug, order: subjects.length }));
  }

  const subjectsByCategory = {};
  for (const s of subjects) {
    const exam = exams.find((e) => e._id.equals(s.examId));
    if (!subjectsByCategory[exam.category]) subjectsByCategory[exam.category] = [];
    subjectsByCategory[exam.category].push(s);
  }

  const subjectsBySlug = Object.fromEntries(subjects.map((s) => [s.slug, s]));

  const topics = [];
  for (const exam of exams) {
    const subs = subjectsByCategory[exam.category] || [];
    for (const sub of subs.slice(0, 2)) {
      topics.push(
        await Topic.create({
          subjectId: sub._id,
          examId: exam._id,
          name: `${sub.name} — Core`,
          slug: `${sub.slug}-core`,
        })
      );
    }
  }

  const topicsByCategory = {};
  for (const t of topics) {
    const exam = exams.find((e) => e._id.equals(t.examId));
    if (!topicsByCategory[exam.category]) topicsByCategory[exam.category] = [];
    topicsByCategory[exam.category].push(t);
  }

  const sscExam = examByCategory.ssc;
  const sscTopic = topics.find((t) => t.examId.equals(sscExam._id)) || topics[0];
  const mixedDocs = createMixedQuestionDocs({
    examId: sscExam._id,
    subjectsBySlug,
    defaultTopicId: sscTopic._id,
  });
  const mixedQuestions = await Question.insertMany(mixedDocs);
  const mixedQuestionIds = mixedQuestions.map((q) => q._id);

  const maxQuestions = Math.max(
    ...MOCK_TEST_CONFIGS.filter((c) => !c.useMixedSeed).map((c) => c.questionCount)
  );
  const allQuestionDocs = [];

  for (const category of ['upsc', 'ssc', 'banking', 'railway', 'defence', 'teaching']) {
    const exam = examByCategory[category];
    const count = Math.min(category === 'upsc' ? maxQuestions + 20 : maxQuestions, 80);
    const docs = generateQuestionsForExam({
      exam,
      subjects: subjectsByCategory[category] || subjects.slice(0, 1),
      topics: topicsByCategory[category] || [],
      category,
      count,
    });
    allQuestionDocs.push(...docs);
  }

  const createdQuestions = await Question.insertMany(allQuestionDocs);
  const questionsByCategory = {};
  for (const q of createdQuestions) {
    const exam = exams.find((e) => e._id.equals(q.examId));
    if (!questionsByCategory[exam.category]) questionsByCategory[exam.category] = [];
    questionsByCategory[exam.category].push(q);
  }
  questionsByCategory.mixed = mixedQuestions;

  const upscExam = examByCategory.upsc;
  const upscTopic = topics.find((t) => t.examId.equals(upscExam._id)) || topics[0];
  const examSeriesQuestionIds = {};

  for (const config of EXAM_SERIES_MOCK_CONFIGS) {
    const docs = createExamSeriesQuestionDocs({
      partKey: config.partKey,
      examId: upscExam._id,
      subjectsBySlug,
      defaultTopicId: upscTopic._id,
    });
    const created = await Question.insertMany(docs);
    examSeriesQuestionIds[config.partKey] = created.map((q) => q._id);
  }

  const mockTests = [];
  for (const config of MOCK_TEST_CONFIGS) {
    if (config.useMixedSeed) {
      mockTests.push(buildMockTestDoc(config, sscExam._id, mixedQuestionIds));
      continue;
    }

    const exam = examByCategory[config.category];
    const pool = questionsByCategory[config.category] || [];
    const questionIds = pool.slice(0, config.questionCount).map((q) => q._id);

    if (questionIds.length < config.questionCount) {
      console.warn(`Warning: only ${questionIds.length} questions for ${config.title}`);
    }

    mockTests.push(buildMockTestDoc(config, exam._id, questionIds));
  }

  for (const config of EXAM_SERIES_MOCK_CONFIGS) {
    const exam = examByCategory[config.category];
    const ids = examSeriesQuestionIds[config.partKey] || [];
    mockTests.push(buildMockTestDoc(config, exam._id, ids));
  }

  await MockTest.insertMany(mockTests);

  await ExternalResource.insertMany([
    { title: 'Testbook', url: 'https://testbook.com', category: 'mock_test_platform', examCategories: ['ssc', 'banking', 'railway', 'upsc'], description: 'Mock tests, live classes, and PYQs', order: 1 },
    { title: 'Oliveboard', url: 'https://www.oliveboard.in', category: 'mock_test_platform', examCategories: ['banking', 'ssc', 'railway'], description: 'Banking and government exam mock tests', order: 2 },
    { title: 'Adda247', url: 'https://www.adda247.com', category: 'mock_test_platform', examCategories: ['ssc', 'banking', 'railway', 'teaching'], description: 'Mock tests and video courses', order: 3 },
    { title: "BYJU'S Exam Prep (Gradeup)", url: 'https://byjusexamprep.com', category: 'mock_test_platform', examCategories: ['upsc', 'ssc', 'banking'], description: 'Exam preparation and mock tests', order: 4 },
    { title: 'ixamBee', url: 'https://www.ixambee.com', category: 'mock_test_platform', examCategories: ['banking', 'ssc', 'railway'], description: 'Free mock tests for government exams', order: 5 },
    { title: 'FreeJobAlert Mock Tests', url: 'https://www.freejobalert.com', category: 'mock_test_platform', examCategories: ['ssc', 'railway', 'state_psc'], description: 'Job alerts and practice tests', order: 6 },
    { title: 'SSC Official Website', url: 'https://ssc.gov.in', category: 'official', examCategories: ['ssc'], description: 'Official SSC notifications and question papers', isOfficial: true, syncEnabled: true, syncUrl: 'https://ssc.gov.in', order: 1 },
    { title: 'UPSC Official Website', url: 'https://upsc.gov.in', category: 'official', examCategories: ['upsc'], description: 'Official UPSC notifications and previous papers', isOfficial: true, syncEnabled: true, syncUrl: 'https://upsc.gov.in', order: 2 },
    { title: 'NTA Official Website', url: 'https://nta.ac.in', category: 'official', examCategories: ['teaching', 'other'], description: 'National Testing Agency official portal', isOfficial: true, syncEnabled: true, syncUrl: 'https://nta.ac.in', order: 3 },
    { title: 'BankersAdda Question Bank', url: 'https://www.bankersadda.com', category: 'question_bank', examCategories: ['banking'], description: 'Banking exam questions and quizzes', order: 1 },
    { title: 'Jagran Josh Previous Year Papers', url: 'https://www.jagranjosh.com/articles/previous-year-question-papers', category: 'previous_papers', examCategories: ['upsc', 'ssc', 'banking', 'railway'], description: 'Previous year papers by exam', order: 1 },
    { title: 'Testbook Previous Year Papers', url: 'https://testbook.com/previous-year-papers', category: 'previous_papers', examCategories: ['ssc', 'banking', 'railway', 'upsc'], description: 'Downloadable PYQ PDFs', order: 2 },
  ]);

  const today = new Date().toISOString().slice(0, 10);
  await DailyQuiz.create({
    date: today,
    title: `Daily Quiz — ${today}`,
    examId: examByCategory.upsc._id,
    questionIds: questionsByCategory.upsc.slice(0, 10).map((q) => q._id),
    duration: 15,
  });

  const examSeriesTotal = Object.values(examSeriesQuestionIds).reduce((n, ids) => n + ids.length, 0);
  const totalQ = mixedQuestions.length + createdQuestions.length + examSeriesTotal;
  console.log('Seed completed!');
  console.log(`Admin: admin@govexam.com / admin123`);
  console.log(`Student: student@govexam.com / student123`);
  console.log(`Total Questions: ${totalQ}`);
  console.log(`Mock Tests: ${mockTests.length} (includes 4×50 MCQ exam series parts)`);
  console.log('Exam Series: Part 1 Polity/History, Part 2 Geo/Science, Part 3 Reasoning/Aptitude, Part 4 English/Computer');
  mockTests.forEach((m) => console.log(`  - ${m.title}: ${m.questionIds.length} Q, stage=${m.stage}, category=${m.category}`));

  process.exit(0);
};

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
