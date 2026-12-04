import mongoose from 'mongoose';

const favoriteSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    questionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Question', required: true },
  },
  { timestamps: true }
);

favoriteSchema.index({ userId: 1, questionId: 1 }, { unique: true });

export default mongoose.model('FavoriteQuestion', favoriteSchema);
