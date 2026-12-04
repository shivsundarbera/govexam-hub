import mongoose from 'mongoose';

const externalResourceSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    url: { type: String, required: true },
    category: {
      type: String,
      enum: [
        'mock_test_platform',
        'official',
        'question_bank',
        'previous_papers',
        'study_material',
      ],
      required: true,
    },
    examCategories: [{
      type: String,
      enum: ['upsc', 'ssc', 'banking', 'railway', 'state_psc', 'defence', 'teaching', 'other'],
    }],
    description: { type: String, default: '' },
    logoUrl: { type: String, default: '' },
    isOfficial: { type: Boolean, default: false },
    syncEnabled: { type: Boolean, default: false },
    syncUrl: { type: String, default: '' },
    lastSyncedAt: { type: Date },
    isActive: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

externalResourceSchema.index({ category: 1, isActive: 1 });

export default mongoose.model('ExternalResource', externalResourceSchema);
