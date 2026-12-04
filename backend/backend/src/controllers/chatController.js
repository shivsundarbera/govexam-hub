import ChatConversation from '../models/ChatConversation.js';
import { chatService } from '../services/chatService.js';
import { sendSuccess, sendError, asyncHandler } from '../utils/helpers.js';
import { assertChatAccess, incrementChatUsage } from '../services/membershipService.js';

export const getConversations = asyncHandler(async (req, res) => {
  const conversations = await ChatConversation.find({ userId: req.user._id })
    .select('-messages')
    .sort({ updatedAt: -1 });
  sendSuccess(res, conversations);
});

export const createConversation = asyncHandler(async (req, res) => {
  const { title, mode, language, context } = req.body;
  const conversation = await ChatConversation.create({
    userId: req.user._id,
    title: title || 'New Conversation',
    mode: mode || 'general',
    language: language || req.user.preferredLang || 'en',
    context: context || {},
  });
  sendSuccess(res, conversation, 201);
});

export const getConversation = asyncHandler(async (req, res) => {
  const conversation = await ChatConversation.findOne({
    _id: req.params.id,
    userId: req.user._id,
  });
  if (!conversation) return sendError(res, 'Conversation not found', 404);
  sendSuccess(res, conversation);
});

export const sendMessage = asyncHandler(async (req, res) => {
  const { content, mode, language, context } = req.body;
  const conversation = await ChatConversation.findOne({
    _id: req.params.id,
    userId: req.user._id,
  });
  if (!conversation) return sendError(res, 'Conversation not found', 404);

  const activeMode = mode || conversation.mode;
  const access = await assertChatAccess(req.user, activeMode);
  if (!access.ok) {
    return sendError(res, access.message, 403, access.code, [{ membership: access.membership }]);
  }

  if (mode) conversation.mode = mode;
  if (language) conversation.language = language;
  if (context) conversation.context = { ...conversation.context, ...context };

  conversation.messages.push({ role: 'user', content });
  const reply = await chatService.sendMessage({
    conversation,
    userMessage: content,
    userId: req.user._id,
  });

  conversation.messages.push({ role: 'assistant', content: reply.content, metadata: reply.metadata });

  if (conversation.messages.length === 1) {
    conversation.title = content.slice(0, 50) + (content.length > 50 ? '...' : '');
  }

  await conversation.save();
  await incrementChatUsage(req.user);
  sendSuccess(res, { reply, conversation });
});

export const deleteConversation = asyncHandler(async (req, res) => {
  await ChatConversation.deleteOne({ _id: req.params.id, userId: req.user._id });
  sendSuccess(res, { message: 'Conversation deleted' });
});

export const generateQuiz = asyncHandler(async (req, res) => {
  const quiz = await chatService.generateQuiz(req.body);
  sendSuccess(res, quiz);
});

export const generateStudyPlan = asyncHandler(async (req, res) => {
  const access = await assertChatAccess(req.user, 'study_plan');
  if (!access.ok) {
    return sendError(res, access.message, 403, access.code, [{ membership: access.membership }]);
  }
  const plan = await chatService.generateStudyPlan({
    userId: req.user._id,
    ...req.body,
  });
  await incrementChatUsage(req.user);
  sendSuccess(res, plan);
});
