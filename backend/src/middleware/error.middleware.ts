import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/AppError';
import { logError } from '../utils/logger';
import { AuthRequest } from './auth.middleware';

export const errorHandler = async (
  err: Error | AppError,
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  let error = { ...err };
  error.message = err.message;

  // Log error to MongoDB
  await logError(err, 'API Error', {
    path: req.path,
    method: req.method,
    userId: req.user?._id,
    statusCode: (err as AppError).statusCode || 500,
  });

  // Mongoose bad ObjectId
  if (err.name === 'CastError') {
    const message = 'Resource not found';
    error = new AppError(message, 404);
  }

  // Mongoose duplicate key
  if ((err as any).code === 11000) {
    const message = 'Duplicate field value entered';
    error = new AppError(message, 400);
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const message = Object.values((err as any).errors)
      .map((val: any) => val.message)
      .join(', ');
    error = new AppError(message, 400);
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    const message = 'Invalid token';
    error = new AppError(message, 401);
  }

  if (err.name === 'TokenExpiredError') {
    const message = 'Token expired';
    error = new AppError(message, 401);
  }

  res.status((error as AppError).statusCode || 500).json({
    success: false,
    error: error.message || 'Server Error',
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
  });
};