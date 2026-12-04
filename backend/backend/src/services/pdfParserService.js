import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const pdfParse = require('pdf-parse');

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * Extract MCQ blocks from exam paper text.
 * Handles patterns: "1. Question", "Q1.", "(a) option" style.
 */
export function parseQuestionsFromText(text) {
  const normalized = text
    .replace(/\r\n/g, '\n')
    .replace(/\u00a0/g, ' ')
    .replace(/\s+\n/g, '\n')
    .trim();

  const blocks = normalized.split(/(?=(?:^|\n)\s*(?:Q(?:uestion)?\.?\s*)?\d+[\.\):\-]\s)/im);
  const questions = [];

  for (const block of blocks) {
    const trimmed = block.trim();
    if (trimmed.length < 20) continue;

    const headerMatch = trimmed.match(/^(?:Q(?:uestion)?\.?\s*)?(\d+)[\.\):\-]\s*(.*)/is);
    if (!headerMatch) continue;

    let body = headerMatch[2].trim();
    const optionRegex = /\(([a-dA-D])\)\s*([^\(]+?)(?=\([a-dA-D]\)|$)/gs;
    const options = [];
    let match;

    while ((match = optionRegex.exec(body)) !== null) {
      options.push({
        id: match[1].toLowerCase(),
        text: match[2].replace(/\s+/g, ' ').trim(),
        isCorrect: false,
      });
    }

    if (options.length >= 2) {
      const firstOptionIndex = body.search(/\([a-dA-D]\)/);
      const questionText = body.slice(0, firstOptionIndex).replace(/\s+/g, ' ').trim();
      if (questionText.length >= 10) {
        questions.push({
          questionText,
          options,
          questionType: 'mcq',
          correctAnswer: options[0].id,
          difficulty: 'medium',
        });
      }
    } else {
      const lines = body.split('\n').map((l) => l.trim()).filter(Boolean);
      if (lines[0]?.length >= 15) {
        questions.push({
          questionText: lines[0],
          options: [],
          questionType: 'descriptive',
          correctAnswer: '',
          difficulty: 'medium',
        });
      }
    }
  }

  return questions;
}

export async function extractTextFromPdf(filePath) {
  const absolutePath = path.isAbsolute(filePath)
    ? filePath
    : path.join(__dirname, '../../', filePath.replace(/^\//, ''));

  const buffer = await fs.readFile(absolutePath);
  const data = await pdfParse(buffer);
  return data.text || '';
}

export async function parsePdfPaper({ filePath, examId, subjectId, topicId, year, paperId }) {
  const text = await extractTextFromPdf(filePath);
  const parsed = parseQuestionsFromText(text);

  return parsed.map((q) => ({
    ...q,
    examId,
    subjectId,
    topicId,
    year,
    paperId,
    isPublished: false,
    marks: 1,
    negativeMarks: 0,
    tags: ['pdf-import'],
  }));
}
