/**
 * Copy study PDFs from Downloads and register in DB.
 * Run: npm run seed:study-pdfs
 */
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import connectDB from '../config/db.js';
import StudyPdf from '../models/StudyPdf.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '../../.env') });

const uploadDir = path.join(__dirname, '../../uploads/study-pdfs');

const STUDY_PDF_SOURCES = [
  {
    sourcePath: path.join(process.env.USERPROFILE || '', 'Downloads', 'MCQ-s-20210330161759.pdf'),
    filename: 'mcq-set-march-2021.pdf',
    title: 'MCQ Practice Set (March 2021)',
    description: 'General MCQ practice set for government exam preparation.',
    category: 'general',
    examCategories: ['ssc', 'upsc', 'banking'],
    year: 2021,
    order: 1,
  },
  {
    sourcePath: path.join(process.env.USERPROFILE || '', 'Downloads', '11 Apr 2022 S1.pdf'),
    filename: 'ssc-cgl-11-apr-2022-shift-1.pdf',
    title: 'SSC CGL — 11 April 2022 (Shift 1)',
    description: 'Previous year paper / shift paper for SSC CGL Tier examination.',
    category: 'ssc',
    examCategories: ['ssc'],
    year: 2022,
    order: 2,
  },
  {
    sourcePath: path.join(process.env.USERPROFILE || '', 'Downloads', '9 Sep 2024 S1.pdf'),
    filename: 'ssc-cgl-9-sep-2024-shift-1.pdf',
    title: 'SSC CGL — 9 September 2024 (Shift 1)',
    description: 'Latest shift paper for SSC CGL practice.',
    category: 'ssc',
    examCategories: ['ssc'],
    year: 2024,
    order: 3,
  },
  {
    sourcePath: path.join(
      process.env.USERPROFILE || '',
      'Downloads',
      '30 Yearwise SSC CGL Solved Paper (English) 2024.pdf'
    ),
    filename: 'ssc-cgl-30-yearwise-solved-english-2024.pdf',
    title: '30 Year-wise SSC CGL Solved Papers (English) — 2024 Edition',
    description: 'Comprehensive collection of SSC CGL solved previous year papers in English.',
    category: 'ssc',
    examCategories: ['ssc'],
    year: 2024,
    order: 4,
  },
];

const seedStudyPdfs = async () => {
  await connectDB();
  if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

  await StudyPdf.deleteMany({});

  for (const item of STUDY_PDF_SOURCES) {
    if (!fs.existsSync(item.sourcePath)) {
      console.warn(`Skipped (file not found): ${item.sourcePath}`);
      continue;
    }

    const dest = path.join(uploadDir, item.filename);
    fs.copyFileSync(item.sourcePath, dest);
    const stat = fs.statSync(dest);

    await StudyPdf.create({
      title: item.title,
      description: item.description,
      category: item.category,
      examCategories: item.examCategories,
      year: item.year,
      filename: item.filename,
      fileSize: stat.size,
      order: item.order,
      isPublished: true,
    });

    console.log(`Added: ${item.title}`);
  }

  const count = await StudyPdf.countDocuments();
  console.log(`Study PDF library ready: ${count} file(s).`);
  process.exit(0);
};

seedStudyPdfs().catch((err) => {
  console.error(err);
  process.exit(1);
});
