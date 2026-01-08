import rateLimit from 'express-rate-limit';
import { Request, Response } from 'express';
import config from '../config/env';
import logger from '../utils/logger';

/* =======================
   Global Rate Limiter
======================= */
const rateLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.max,

  standardHeaders: true,
  legacyHeaders: false,

  message: {
    success: false,
    message: 'Too many requests from this IP, please try again later',
  },

  handler: (req: Request, res: Response) => {
    logger.warn('Rate limit exceeded', {
      ip: req.ip,
      path: req.originalUrl,
      method: req.method,
    });

    res.status(429).json({
      success: false,
      message: 'Too many requests from this IP, please try again later',
    });
  },
});

/* =======================
   Auth Rate Limiter
======================= */
export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  skipSuccessfulRequests: true,

  message: {
    success: false,
    message: 'Too many login attempts, please try again after 15 minutes',
  },
});

/* =======================
   API Rate Limiter
======================= */
export const apiRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 60,

  message: {
    success: false,
    message: 'Too many API requests, please slow down',
  },
});

export default rateLimiter;
