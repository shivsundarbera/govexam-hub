import mongoose from 'mongoose';

const stepSchema = new mongoose.Schema(
  {
    order: { type: Number, required: true },
    title: { type: String, default: '' },
    content: { type: String, required: true },
    formula: { type: String, default: '' },
  },
  { _id: false }
);

const alternativeMethodSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    explanation: { type: String, required: true },
  },
  { _id: false }
);

const solutionSchema = new mongoose.Schema(
  {
    questionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Question', required: true, unique: true },
    explanation: { type: String, required: true },
    steps: [stepSchema],
    images: [{ type: String }],
    alternativeMethods: [alternativeMethodSchema],
    videoUrl: { type: String, default: '' },
    references: [{ type: String }],
  },
  { timestamps: true }
);

export default mongoose.model('Solution', solutionSchema);
