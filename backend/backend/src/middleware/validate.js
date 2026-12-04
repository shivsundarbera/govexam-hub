import { validationResult } from 'express-validator';
import { sendError } from '../utils/helpers.js';

export const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return sendError(res, 'Validation failed', 400, 'VALIDATION_ERROR', errors.array());
  }
  next();
};

export const errorHandler = (err, req, res, next) => {
  console.error(err.stack);

  if (err.name === 'ValidationError') {
    return sendError(res, err.message, 400, 'VALIDATION_ERROR');
  }
  if (err.code === 11000) {
    return sendError(res, 'Duplicate field value', 400, 'DUPLICATE_ERROR');
  }
  if (err.name === 'CastError') {
    return sendError(res, 'Invalid ID format', 400, 'INVALID_ID');
  }

  return sendError(res, err.message || 'Internal server error', err.statusCode || 500);
};

export const notFound = (req, res) => {
  sendError(res, `Route not found: ${req.originalUrl}`, 404, 'NOT_FOUND');
};
