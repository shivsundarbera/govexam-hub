import mongoose from 'mongoose';

const dailyQuizSchema = new mongoose.Schema(
  {
    date: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    examId: { type: mongoose.Schema.Types.ObjectId, ref: 'Exam' },
    questionIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Question' }],
    duration: { type: Number, default: 15 },
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model('DailyQuiz', dailyQuizSchema);
