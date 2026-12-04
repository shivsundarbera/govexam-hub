import { body } from 'express-validator';
import User from '../models/User.js';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../utils/jwt.js';
import { sendSuccess, sendError, asyncHandler } from '../utils/helpers.js';
import { attachMembership, loadUserWithMembership } from '../services/membershipService.js';

export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  const exists = await User.findOne({ email });
  if (exists) return sendError(res, 'Email already registered', 400, 'DUPLICATE_ERROR');

  const user = await User.create({ name, email, password });
  const accessToken = generateAccessToken(user._id);
  const refreshToken = generateRefreshToken(user._id);

  sendSuccess(res, { user: attachMembership(user), accessToken, refreshToken }, 201);
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    return sendError(res, 'Invalid email or password', 401, 'INVALID_CREDENTIALS');
  }
  if (!user.isActive) return sendError(res, 'Account deactivated', 403, 'FORBIDDEN');

  user.lastLoginAt = new Date();
  await user.save();

  const accessToken = generateAccessToken(user._id);
  const refreshToken = generateRefreshToken(user._id);

  sendSuccess(res, { user: attachMembership(user), accessToken, refreshToken });
});

export const refresh = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) return sendError(res, 'Refresh token required', 400);

  try {
    const decoded = verifyRefreshToken(refreshToken);
    const user = await User.findById(decoded.id);
    if (!user) return sendError(res, 'User not found', 401);

    const accessToken = generateAccessToken(user._id);
    sendSuccess(res, { accessToken });
  } catch {
    return sendError(res, 'Invalid refresh token', 401);
  }
});

export const getMe = asyncHandler(async (req, res) => {
  const user = await loadUserWithMembership(req.user._id);
  if (!user) return sendError(res, 'User not found', 404);
  await user.populate('targetExams', 'name slug');
  sendSuccess(res, attachMembership(user));
});

export const updateProfile = asyncHandler(async (req, res) => {
  const { name, preferredLang, targetExams, avatar } = req.body;
  const user = await User.findByIdAndUpdate(
    req.user._id,
    { name, preferredLang, targetExams, avatar },
    { new: true, runValidators: true }
  );
  sendSuccess(res, user);
});

export const registerValidation = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
];

export const loginValidation = [
  body('email').isEmail().withMessage('Valid email required'),
  body('password').notEmpty().withMessage('Password is required'),
];
