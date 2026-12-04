import mongoose from 'mongoose';

const subjectSchema = new mongoose.Schema(
  {
    examId: { type: mongoose.Schema.Types.ObjectId, ref: 'Exam', required: true },
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, lowercase: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

subjectSchema.index({ examId: 1, slug: 1 }, { unique: true });

export default mongoose.model('Subject', subjectSchema);
