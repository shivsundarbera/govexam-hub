import mongoose from 'mongoose';

const chatMessageSchema = new mongoose.Schema(
  {
    role: { type: String, enum: ['user', 'assistant', 'system'], required: true },
    content: { type: String, required: true },
    metadata: {
      tokens: Number,
      model: String,
      sources: [{ type: String }],
    },
  },
  { timestamps: true }
);

const chatConversationSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, default: 'New Conversation' },
    mode: { type: String, enum: ['general', 'pyq', 'quiz', 'study_plan', 'numerical'], default: 'general' },
    language: { type: String, default: 'en' },
    messages: [chatMessageSchema],
    context: {
      examId: { type: mongoose.Schema.Types.ObjectId, ref: 'Exam' },
      topicId: { type: mongoose.Schema.Types.ObjectId, ref: 'Topic' },
      relatedQuestionIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Question' }],
    },
  },
  { timestamps: true }
);

export default mongoose.model('ChatConversation', chatConversationSchema);
