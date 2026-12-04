import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import connectDB from './config/db.js';
import { errorHandler, notFound } from './middleware/validate.js';

import authRoutes from './routes/authRoutes.js';
import examRoutes from './routes/examRoutes.js';
import subjectRoutes from './routes/subjectRoutes.js';
import topicRoutes from './routes/topicRoutes.js';
import questionRoutes from './routes/questionRoutes.js';
import mockTestRoutes from './routes/mockTestRoutes.js';
import chatRoutes from './routes/chatRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import questionBankRoutes from './routes/questionBankRoutes.js';
import membershipRoutes from './routes/membershipRoutes.js';
import studyPdfRoutes from './routes/studyPdfRoutes.js';
import { syncService } from './services/questionBankService.js';

dotenv.config();

console.log("OPENAI KEY FOUND:", !!process.env.OPENAI_API_KEY);
console.log("KEY PREFIX:", process.env.OPENAI_API_KEY?.substring(0, 10));

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

connectDB();

const app = express();

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:3000', credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 200 });
app.use('/api', limiter);

app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'GovExam Hub API is running' });
});

const clientUrl = process.env.CLIENT_URL || 'http://localhost:3000';
app.get('/', (req, res) => {
  res.redirect(302, clientUrl);
});

app.use('/api/auth', authRoutes);
app.use('/api/exams', examRoutes);
app.use('/api/subjects', subjectRoutes);
app.use('/api/topics', topicRoutes);
app.use('/api/questions', questionRoutes);
app.use('/api/mock-tests', mockTestRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/question-bank', questionBankRoutes);
app.use('/api/membership', membershipRoutes);
app.use('/api/study-pdfs', studyPdfRoutes);

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`GovExam Hub API running on port ${PORT}`);
  syncService.scheduleAutoSync();
});

export default app;
