import mongoose from 'mongoose';

const topicSchema = new mongoose.Schema(
  {
    subjectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true },
    examId: { type: mongoose.Schema.Types.ObjectId, ref: 'Exam', required: true },
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, lowercase: true },
  },
  { timestamps: true }
);

topicSchema.index({ examId: 1, slug: 1 });

export default mongoose.model('Topic', topicSchema);
