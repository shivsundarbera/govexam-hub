import mongoose from 'mongoose';

const optionSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    text: { type: String, required: true },
    isCorrect: { type: Boolean, default: false },
  },
  { _id: false }
);

const questionSchema = new mongoose.Schema(
  {
    examId: { type: mongoose.Schema.Types.ObjectId, ref: 'Exam', required: true },
    subjectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true },
    topicId: { type: mongoose.Schema.Types.ObjectId, ref: 'Topic' },
    year: { type: Number, required: true },
    questionText: { type: String, required: true },
    questionType: { type: String, enum: ['mcq', 'numerical', 'descriptive'], default: 'mcq' },
    options: [optionSchema],
    correctAnswer: { type: mongoose.Schema.Types.Mixed, required: true },
    difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
    marks: { type: Number, default: 1 },
    negativeMarks: { type: Number, default: 0 },
    tags: [{ type: String }],
    paperId: { type: mongoose.Schema.Types.ObjectId, ref: 'QuestionPaper' },
    isPublished: { type: Boolean, default: true },
    stats: {
      attempts: { type: Number, default: 0 },
      correctRate: { type: Number, default: 0 },
      avgTime: { type: Number, default: 0 },
    },
  },
  { timestamps: true }
);

questionSchema.index({ examId: 1, year: 1, subjectId: 1, topicId: 1, difficulty: 1 });
questionSchema.index({ questionText: 'text', tags: 'text' });

export default mongoose.model('Question', questionSchema);
