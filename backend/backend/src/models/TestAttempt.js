import mongoose from 'mongoose';

const answerSchema = new mongoose.Schema(
  {
    questionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Question', required: true },
    answer: { type: mongoose.Schema.Types.Mixed },
    isCorrect: { type: Boolean, default: false },
    timeSpent: { type: Number, default: 0 },
  },
  { _id: false }
);

const testAttemptSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    mockTestId: { type: mongoose.Schema.Types.ObjectId, ref: 'MockTest', required: true },
    status: { type: String, enum: ['in_progress', 'submitted', 'expired'], default: 'in_progress' },
    startedAt: { type: Date, default: Date.now },
    submittedAt: { type: Date },
    answers: [answerSchema],
    score: { type: Number, default: 0 },
    accuracy: { type: Number, default: 0 },
    rank: { type: Number },
    percentile: { type: Number },
    analysis: {
      subjectWise: [{ subjectId: mongoose.Schema.Types.ObjectId, correct: Number, total: Number }],
      topicWise: [{ topicId: mongoose.Schema.Types.ObjectId, correct: Number, total: Number }],
      weakAreas: [{ type: String }],
    },
  },
  { timestamps: true }
);

testAttemptSchema.index({ userId: 1, mockTestId: 1 });
testAttemptSchema.index({ mockTestId: 1, score: -1 });

export default mongoose.model('TestAttempt', testAttemptSchema);
