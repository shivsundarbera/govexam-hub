import mongoose from 'mongoose';

const questionPaperSchema = new mongoose.Schema(
  {
    examId: { type: mongoose.Schema.Types.ObjectId, ref: 'Exam', required: true },
    year: { type: Number, required: true },
    title: { type: String, required: true },
    pdfUrl: { type: String, required: true },
    totalQuestions: { type: Number, default: 0 },
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    parseStatus: { type: String, enum: ['pending', 'processing', 'done', 'failed'], default: 'pending' },
  },
  { timestamps: true }
);

export default mongoose.model('QuestionPaper', questionPaperSchema);
