import { Request, Response, NextFunction } from 'express';
import logger from '../utils/logger';
import config from '../config/env';

interface ErrorWithStatus extends Error {
  status?: number;
  code?: number;
  errors?: any[];
}

const errorHandler = (
  err: ErrorWithStatus,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const statusCode = err.status || err.code || 500;
  
  // Log error
  logger.error('Error:', {
    message: err.message,
    stack: config.isDevelopment ? err.stack : undefined,
    path: req.path,
    method: req.method,
    ip: req.ip,
    userId: (req as any).user?._id,
  });

  // Mongoose validation error
  if (err.name === 'ValidationError' && (err as any).errors) {
    const errors = Object.values((err as any).errors).map((e: any) => ({
      field: e.path,
      message: e.message,
    }));
    
    res.status(400).json({
      success: false,
      message: 'Validation Error',
      errors,
    });
    return;
  }

  // Mongoose duplicate key error
  if (err.code === 11000) {
    const field = Object.keys((err as any).keyPattern)[0];
    res.status(409).json({
      success: false,
      message: `Duplicate field value: ${field}. Please use another value`,
    });
    return;
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    res.status(401).json({
      success: false,
      message: 'Invalid token. Please log in again',
    });
    return;
  }

  if (err.name === 'TokenExpiredError') {
    res.status(401).json({
      success: false,
      message: 'Token expired. Please log in again',
    });
    return;
  }

  // Default error response
  const response: any = {
    success: false,
    message: err.message || 'Internal Server Error',
  };

  if (config.isDevelopment) {
    response.stack = err.stack;
  }

  res.status(statusCode).json(response);
};

export default errorHandler;