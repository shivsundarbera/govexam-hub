import mongoose from 'mongoose';

const userProgressSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    examId: { type: mongoose.Schema.Types.ObjectId, ref: 'Exam' },
    questionsAttempted: { type: Number, default: 0 },
    questionsCorrect: { type: Number, default: 0 },
    testsCompleted: { type: Number, default: 0 },
    studyStreak: { type: Number, default: 0 },
    subjectStats: [
      {
        subjectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject' },
        attempted: { type: Number, default: 0 },
        correct: { type: Number, default: 0 },
        accuracy: { type: Number, default: 0 },
      },
    ],
    topicStats: [
      {
        topicId: { type: mongoose.Schema.Types.ObjectId, ref: 'Topic' },
        attempted: { type: Number, default: 0 },
        correct: { type: Number, default: 0 },
        accuracy: { type: Number, default: 0 },
      },
    ],
    lastActiveAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export default mongoose.model('UserProgress', userProgressSchema);
