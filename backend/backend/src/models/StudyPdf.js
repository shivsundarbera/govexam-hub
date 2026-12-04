import mongoose from 'mongoose';

const studyPdfSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    category: {
      type: String,
      enum: ['ssc', 'upsc', 'banking', 'railway', 'general'],
      default: 'ssc',
    },
    examCategories: [{ type: String }],
    year: { type: Number },
    filename: { type: String, required: true },
    fileSize: { type: Number, default: 0 },
    order: { type: Number, default: 0 },
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model('StudyPdf', studyPdfSchema);
