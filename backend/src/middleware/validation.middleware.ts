import { Request, Response, NextFunction } from 'express';
import Joi from 'joi';

export const validateComment = (req: Request, res: Response, next: NextFunction) => {
  const schema = Joi.object({
    content: Joi.string()
      .required()
      .min(1)
      .max(5000)
      .messages({
        'string.empty': 'Comment content is required',
        'string.min': 'Comment must be at least 1 character',
        'string.max': 'Comment cannot exceed 5000 characters',
      }),
    postId: Joi.string()
      .hex()
      .length(24)
      .when('$route', {
        is: 'create',
        then: Joi.required(),
        otherwise: Joi.forbidden(),
      })
      .messages({
        'string.hex': 'Invalid post ID format',
        'string.length': 'Post ID must be 24 characters',
      }),
    parentCommentId: Joi.string()
      .hex()
      .length(24)
      .optional()
      .messages({
        'string.hex': 'Invalid parent comment ID format',
        'string.length': 'Parent comment ID must be 24 characters',
      }),
    reason: Joi.string()
      .when('$route', {
        is: 'report',
        then: Joi.required().min(10).max(500),
        otherwise: Joi.forbidden(),
      })
      .messages({
        'string.min': 'Reason must be at least 10 characters',
        'string.max': 'Reason cannot exceed 500 characters',
      }),
  });

  const route = req.originalUrl.includes('report') ? 'report' : 'create';
  
  const { error } = schema.validate(req.body, { context: { route } });
  
  if (error) {
    return res.status(400).json({
      success: false,
      message: error.details[0].message,
    });
  }
  
  next();
};