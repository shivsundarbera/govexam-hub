import mongoose from 'mongoose';

const mockTestSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    examId: { type: mongoose.Schema.Types.ObjectId, ref: 'Exam', required: true },
    description: { type: String, default: '' },
    duration: { type: Number, required: true },
    totalMarks: { type: Number, required: true },
    negativeMarking: { type: Number, default: 0.33 },
    category: {
      type: String,
      enum: ['upsc', 'ssc', 'banking', 'railway', 'defence', 'teaching', 'state_psc', 'mixed'],
      required: true,
    },
    stage: {
      type: String,
      enum: ['prelims', 'mains', 'tier-1', 'tier-2', 'full-mock', 'sectional'],
      default: 'full-mock',
    },
    questionIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Question' }],
    sections: [
      {
        name: String,
        questionIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Question' }],
        marks: Number,
      },
    ],
    isPublished: { type: Boolean, default: false },
    testSeriesId: { type: mongoose.Schema.Types.ObjectId, ref: 'TestSeries' },
  },
  { timestamps: true }
);

export default mongoose.model('MockTest', mockTestSchema);
