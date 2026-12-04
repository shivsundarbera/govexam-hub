import mongoose from 'mongoose';

const syncJobSchema = new mongoose.Schema(
  {
    sourceId: { type: mongoose.Schema.Types.ObjectId, ref: 'ExternalResource' },
    sourceName: { type: String, required: true },
    status: { type: String, enum: ['running', 'completed', 'failed'], default: 'running' },
    papersFound: { type: Number, default: 0 },
    questionsImported: { type: Number, default: 0 },
    logs: [{ type: String }],
    error: { type: String, default: '' },
    completedAt: { type: Date },
  },
  { timestamps: true }
);

export default mongoose.model('SyncJob', syncJobSchema);
