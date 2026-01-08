import Comment, { IComment } from '../models/Comment';
import Post from '../models/Post';
import { CreateCommentDto, UpdateCommentDto } from '../types/comment.types';
import { Types } from 'mongoose';
import logger from '../utils/logger';

export class CommentService {
  async createComment(data: CreateCommentDto, userId: string): Promise<IComment> {
    try {
      // Check if post exists and is not deleted
      const post = await Post.findOne({ 
        _id: data.postId, 
        isDeleted: false 
      });
      
      if (!post) {
        throw new Error('Post not found or deleted');
      }

      // Check if parent comment exists (for replies)
      if (data.parentCommentId) {
        const parentComment = await Comment.findOne({
          _id: data.parentCommentId,
          post: data.postId,
          isDeleted: false,
        });
        
        if (!parentComment) {
          throw new Error('Parent comment not found');
        }
      }

      const commentData: any = {
        content: data.content,
        author: new Types.ObjectId(userId),
        post: new Types.ObjectId(data.postId),
        metadata: data.metadata,
      };

      if (data.parentCommentId) {
        commentData.parentComment = new Types.ObjectId(data.parentCommentId);
      }

      const comment = new Comment(commentData);
      await comment.save();

      // Add comment reference to post
      await Post.findByIdAndUpdate(data.postId, {
        $push: { comments: comment._id }
      });

      // Populate author and return
      const populatedComment = await Comment.findById(comment._id)
        .populate('author', 'username email avatar')
        .lean();

      return populatedComment as IComment;
    } catch (error) {
      logger.error('Create comment error:', error);
      throw error;
    }
  }

  async getCommentsByPost(
    postId: string, 
    page: number = 1, 
    limit: number = 20,
    userId?: string
  ): Promise<{
    comments: any[];
    total: number;
    pages: number;
  }> {
    try {
      const result = await Comment.findActiveCommentsByPost(postId, page, limit);
      
      // Add permission flags if user is logged in
      if (userId) {
        result.comments = result.comments.map(comment => ({
          ...comment,
          canEdit: comment.author._id.toString() === userId,
          canDelete: comment.author._id.toString() === userId,
        }));
      }

      return result;
    } catch (error) {
      logger.error('Get comments by post error:', error);
      throw error;
    }
  }

  async getCommentById(id: string): Promise<IComment | null> {
    try {
      return await Comment.findOne({ 
        _id: id, 
        isDeleted: false 
      })
        .populate('author', 'username email avatar')
        .populate({
          path: 'replies',
          match: { isDeleted: false },
          populate: {
            path: 'author',
            select: 'username email avatar',
          },
        })
        .lean();
    } catch (error) {
      logger.error('Get comment by ID error:', error);
      throw error;
    }
  }

  async updateComment(
    id: string, 
    data: UpdateCommentDto, 
    userId: string
  ): Promise<IComment | null> {
    try {
      const comment = await Comment.findOne({ 
        _id: id, 
        isDeleted: false 
      });

      if (!comment) {
        throw new Error('Comment not found');
      }

      // Check permissions
      if (!comment.canEdit(userId)) {
        throw new Error('Unauthorized to edit this comment');
      }

      comment.content = data.content;
      await comment.save();

      return await Comment.findById(id)
        .populate('author', 'username email avatar')
        .lean();
    } catch (error) {
      logger.error('Update comment error:', error);
      throw error;
    }
  }

  async deleteComment(
    id: string, 
    userId: string, 
    userRole: string = 'user'
  ): Promise<IComment | null> {
    try {
      const comment = await Comment.findOne({ 
        _id: id, 
        isDeleted: false 
      });

      if (!comment) {
        throw new Error('Comment not found');
      }

      // Check permissions
      if (!comment.canDelete(userId, userRole)) {
        throw new Error('Unauthorized to delete this comment');
      }

      return await Comment.softDelete(id, userId);
    } catch (error) {
      logger.error('Delete comment error:', error);
      throw error;
    }
  }

  async restoreComment(id: string, userId: string): Promise<IComment | null> {
    try {
      const comment = await Comment.findOne({ 
        _id: id, 
        isDeleted: true 
      });

      if (!comment) {
        throw new Error('Comment not found or not deleted');
      }

      // Check if user is admin or the one who deleted it
      if (comment.deletedBy?.toString() !== userId) {
        throw new Error('Unauthorized to restore this comment');
      }

      return await Comment.restore(id);
    } catch (error) {
      logger.error('Restore comment error:', error);
      throw error;
    }
  }

  async toggleLike(commentId: string, userId: string): Promise<{
    liked: boolean;
    likeCount: number;
    dislikeCount: number;
  }> {
    try {
      const comment = await Comment.findOne({ 
        _id: commentId, 
        isDeleted: false 
      });

      if (!comment) {
        throw new Error('Comment not found');
      }

      const liked = await comment.toggleLike(userId);
      
      return {
        liked,
        likeCount: comment.likes.length,
        dislikeCount: comment.dislikes.length,
      };
    } catch (error) {
      logger.error('Toggle like error:', error);
      throw error;
    }
  }

  async toggleDislike(commentId: string, userId: string): Promise<{
    disliked: boolean;
    likeCount: number;
    dislikeCount: number;
  }> {
    try {
      const comment = await Comment.findOne({ 
        _id: commentId, 
        isDeleted: false 
      });

      if (!comment) {
        throw new Error('Comment not found');
      }

      const disliked = await comment.toggleDislike(userId);
      
      return {
        disliked,
        likeCount: comment.likes.length,
        dislikeCount: comment.dislikes.length,
      };
    } catch (error) {
      logger.error('Toggle dislike error:', error);
      throw error;
    }
  }

  async reportSpam(
    commentId: string, 
    reporterId: string, 
    reason: string
  ): Promise<void> {
    try {
      const comment = await Comment.findOne({ 
        _id: commentId, 
        isDeleted: false 
      });

      if (!comment) {
        throw new Error('Comment not found');
      }

      await comment.reportSpam(reporterId, reason);
    } catch (error) {
      logger.error('Report spam error:', error);
      throw error;
    }
  }

  async getCommentStats(): Promise<{
    totalComments: number;
    totalReplies: number;
    activeComments: number;
    flaggedComments: number;
    hiddenComments: number;
    commentsToday: number;
  }> {
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const [
        totalComments,
        totalReplies,
        activeComments,
        flaggedComments,
        hiddenComments,
        commentsToday,
      ] = await Promise.all([
        Comment.countDocuments({ parentComment: null }),
        Comment.countDocuments({ parentComment: { $ne: null } }),
        Comment.countDocuments({ status: 'active', isDeleted: false }),
        Comment.countDocuments({ status: 'flagged', isDeleted: false }),
        Comment.countDocuments({ status: 'hidden', isDeleted: false }),
        Comment.countDocuments({ 
          createdAt: { $gte: today },
          isDeleted: false 
        }),
      ]);

      return {
        totalComments,
        totalReplies,
        activeComments,
        flaggedComments,
        hiddenComments,
        commentsToday,
      };
    } catch (error) {
      logger.error('Get comment stats error:', error);
      throw error;
    }
  }

  async getUserComments(userId: string, page: number = 1, limit: number = 20): Promise<{
    comments: any[];
    total: number;
    pages: number;
  }> {
    try {
      const skip = (page - 1) * limit;

      const [comments, total] = await Promise.all([
        Comment.find({ 
          author: userId, 
          isDeleted: false,
          parentComment: null,
        })
          .populate('post', 'title slug')
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit)
          .lean(),
        Comment.countDocuments({ 
          author: userId, 
          isDeleted: false,
          parentComment: null,
        }),
      ]);

      return {
        comments,
        total,
        pages: Math.ceil(total / limit),
      };
    } catch (error) {
      logger.error('Get user comments error:', error);
      throw error;
    }
  }
}

export default new CommentService();