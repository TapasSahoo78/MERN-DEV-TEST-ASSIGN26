import { Request, Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import commentService from '../services/comment.service';
import { validateComment } from '../middleware/validation.middleware';
import logger from '../utils/logger';

export const createComment = async (req: AuthRequest, res: Response) => {
  try {
    const { content, postId, parentCommentId } = req.body;
    const userId = req.user?._id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required',
      });
    }

    const comment = await commentService.createComment({
      content,
      postId,
      parentCommentId,
      metadata: {
        userAgent: req.get('user-agent'),
        ipAddress: req.ip,
      },
    }, userId.toString());

    res.status(201).json({
      success: true,
      data: comment,
      message: 'Comment created successfully',
    });
  } catch (error: any) {
    logger.error('Create comment error:', error);
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to create comment',
    });
  }
};

export const getPostComments = async (req: Request, res: Response) => {
  try {
    const { postId } = req.params;
    const { page = 1, limit = 20 } = req.query;
    const userId = (req as AuthRequest).user?._id?.toString();

    const result = await commentService.getCommentsByPost(
      postId,
      Number(page),
      Number(limit),
      userId
    );

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error: any) {
    logger.error('Get post comments error:', error);
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to fetch comments',
    });
  }
};

export const getComment = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const comment = await commentService.getCommentById(id);

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Comment not found',
      });
    }

    res.status(200).json({
      success: true,
      data: comment,
    });
  } catch (error: any) {
    logger.error('Get comment error:', error);
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to fetch comment',
    });
  }
};

export const updateComment = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { content } = req.body;
    const userId = req.user?._id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required',
      });
    }

    const comment = await commentService.updateComment(
      id, 
      { content }, 
      userId.toString()
    );

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Comment not found',
      });
    }

    res.status(200).json({
      success: true,
      data: comment,
      message: 'Comment updated successfully',
    });
  } catch (error: any) {
    logger.error('Update comment error:', error);
    
    if (error.message.includes('Unauthorized')) {
      return res.status(403).json({
        success: false,
        message: error.message,
      });
    }

    res.status(400).json({
      success: false,
      message: error.message || 'Failed to update comment',
    });
  }
};

export const deleteComment = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user?._id;
    const userRole = req.user?.role;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required',
      });
    }

    const comment = await commentService.deleteComment(
      id, 
      userId.toString(), 
      userRole
    );

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Comment not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Comment deleted successfully',
    });
  } catch (error: any) {
    logger.error('Delete comment error:', error);
    
    if (error.message.includes('Unauthorized')) {
      return res.status(403).json({
        success: false,
        message: error.message,
      });
    }

    res.status(400).json({
      success: false,
      message: error.message || 'Failed to delete comment',
    });
  }
};

export const toggleLike = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user?._id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required',
      });
    }

    const result = await commentService.toggleLike(id, userId.toString());

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error: any) {
    logger.error('Toggle like error:', error);
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to toggle like',
    });
  }
};

export const toggleDislike = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user?._id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required',
      });
    }

    const result = await commentService.toggleDislike(id, userId.toString());

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error: any) {
    logger.error('Toggle dislike error:', error);
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to toggle dislike',
    });
  }
};

export const reportSpam = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;
    const userId = req.user?._id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required',
      });
    }

    if (!reason || reason.trim().length < 10) {
      return res.status(400).json({
        success: false,
        message: 'Reason must be at least 10 characters',
      });
    }

    await commentService.reportSpam(id, userId.toString(), reason);

    res.status(200).json({
      success: true,
      message: 'Comment reported successfully',
    });
  } catch (error: any) {
    logger.error('Report spam error:', error);
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to report comment',
    });
  }
};

export const getCommentStats = async (req: AuthRequest, res: Response) => {
  try {
    const stats = await commentService.getCommentStats();

    res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error: any) {
    logger.error('Get comment stats error:', error);
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to get comment stats',
    });
  }
};

export const getUserComments = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?._id;
    const { page = 1, limit = 20 } = req.query;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required',
      });
    }

    const result = await commentService.getUserComments(
      userId.toString(),
      Number(page),
      Number(limit)
    );

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error: any) {
    logger.error('Get user comments error:', error);
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to get user comments',
    });
  }
};