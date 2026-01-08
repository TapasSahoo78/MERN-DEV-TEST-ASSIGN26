import { Request, Response } from 'express';
import User from '../models/User';
import Post from '../models/Post';
import Comment from '../models/Comment';
import { AuthRequest } from '../middleware/auth.middleware';
import { Types } from 'mongoose';
import logger from '../utils/logger';

// Dashboard Statistics
export const getDashboardStats = async (req: AuthRequest, res: Response) => {
  try {
    const [totalUsers, totalPosts, totalComments, recentUsers] = await Promise.all([
      User.countDocuments(),
      Post.countDocuments({ isDeleted: false }),
      Comment.countDocuments(),
      User.find().sort({ createdAt: -1 }).limit(5).select('username email role createdAt'),
    ]);

    // Get users registered today
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const usersToday = await User.countDocuments({ createdAt: { $gte: today } });

    // Get posts created today
    const postsToday = await Post.countDocuments({ 
      createdAt: { $gte: today },
      isDeleted: false 
    });

    res.status(200).json({
      success: true,
      data: {
        totalUsers,
        totalPosts,
        totalComments,
        usersToday,
        postsToday,
        recentUsers,
      },
    });
  } catch (error) {
    logger.error('Get dashboard stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching dashboard statistics',
    });
  }
};

// User Management
export const getAllUsers = async (req: AuthRequest, res: Response) => {
  try {
    const { page = 1, limit = 10, search = '', role = '' } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const query: any = {};
    
    if (search) {
      query.$or = [
        { username: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }
    
    if (role) {
      query.role = role;
    }

    const [users, total] = await Promise.all([
      User.find(query)
        .select('-password -refreshTokens')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      User.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      data: {
        users,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          pages: Math.ceil(total / Number(limit)),
        },
      },
    });
  } catch (error) {
    logger.error('Get all users error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching users',
    });
  }
};

export const getUserById = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    
    const user = await User.findById(id).select('-password -refreshTokens');
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    logger.error('Get user by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching user',
    });
  }
};

export const updateUser = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { username, email, role, isActive } = req.body;

    // Prevent admin from demoting themselves
    if (id === req.user?._id.toString() && role && role !== 'admin') {
      return res.status(400).json({
        success: false,
        message: 'You cannot change your own role',
      });
    }

    const user = await User.findById(id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    // Update user fields
    if (username) user.username = username;
    if (email) user.email = email;
    if (role) user.role = role;
    if (typeof isActive === 'boolean') user.isActive = isActive;

    await user.save();

    res.status(200).json({
      success: true,
      data: {
        _id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
        isActive: user.isActive,
      },
      message: 'User updated successfully',
    });
  } catch (error: any) {
    logger.error('Update user error:', error);
    
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Email or username already exists',
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Error updating user',
    });
  }
};

export const deleteUser = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    // Prevent admin from deleting themselves
    if (id === req.user?._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot delete your own account',
      });
    }

    const user = await User.findById(id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    // Soft delete - deactivate user
    user.isActive = false;
    await user.save();

    // Delete all user's posts (soft delete)
    await Post.updateMany(
      { author: id },
      { isDeleted: true, deletedAt: new Date() }
    );

    res.status(200).json({
      success: true,
      message: 'User deactivated successfully',
    });
  } catch (error) {
    logger.error('Delete user error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting user',
    });
  }
};

export const toggleUserStatus = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;

    if (typeof isActive !== 'boolean') {
      return res.status(400).json({
        success: false,
        message: 'isActive must be a boolean',
      });
    }

    // Prevent admin from deactivating themselves
    if (id === req.user?._id.toString() && !isActive) {
      return res.status(400).json({
        success: false,
        message: 'You cannot deactivate your own account',
      });
    }

    const user = await User.findById(id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    user.isActive = isActive;
    await user.save();

    res.status(200).json({
      success: true,
      message: `User ${isActive ? 'activated' : 'deactivated'} successfully`,
    });
  } catch (error) {
    logger.error('Toggle user status error:', error);
    res.status(500).json({
      success: false,
      message: 'Error toggling user status',
    });
  }
};

// Post Management
export const getAllPosts = async (req: AuthRequest, res: Response) => {
  try {
    const { page = 1, limit = 10, search = '', author = '' } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const query: any = { isDeleted: false };
    
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { content: { $regex: search, $options: 'i' } },
      ];
    }
    
    if (author) {
      query.author = new Types.ObjectId(author as string);
    }

    const [posts, total] = await Promise.all([
      Post.find(query)
        .populate('author', 'username email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Post.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      data: {
        posts,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          pages: Math.ceil(total / Number(limit)),
        },
      },
    });
  } catch (error) {
    logger.error('Get all posts error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching posts',
    });
  }
};

export const getPostById = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    
    const post = await Post.findOne({ _id: id, isDeleted: false })
      .populate('author', 'username email')
      .populate({
        path: 'comments',
        populate: {
          path: 'author',
          select: 'username email',
        },
      });

    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found',
      });
    }

    res.status(200).json({
      success: true,
      data: post,
    });
  } catch (error) {
    logger.error('Get post by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching post',
    });
  }
};

export const deletePost = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const post = await Post.findOneAndUpdate(
      { _id: id, isDeleted: false },
      { 
        isDeleted: true, 
        deletedAt: new Date(),
        deletedBy: req.user?._id,
      },
      { new: true }
    );

    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found or already deleted',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Post deleted successfully',
    });
  } catch (error) {
    logger.error('Delete post error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting post',
    });
  }
};

export const togglePostStatus = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { isDeleted } = req.body;

    if (typeof isDeleted !== 'boolean') {
      return res.status(400).json({
        success: false,
        message: 'isDeleted must be a boolean',
      });
    }

    const updateData: any = { isDeleted };
    if (isDeleted) {
      updateData.deletedAt = new Date();
      updateData.deletedBy = req.user?._id;
    } else {
      updateData.deletedAt = null;
      updateData.deletedBy = null;
    }

    const post = await Post.findOneAndUpdate(
      { _id: id },
      updateData,
      { new: true }
    );

    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found',
      });
    }

    res.status(200).json({
      success: true,
      message: `Post ${isDeleted ? 'archived' : 'restored'} successfully`,
    });
  } catch (error) {
    logger.error('Toggle post status error:', error);
    res.status(500).json({
      success: false,
      message: 'Error toggling post status',
    });
  }
};

// Comment Management
export const getAllComments = async (req: AuthRequest, res: Response) => {
  try {
    const { page = 1, limit = 10, post = '', author = '' } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const query: any = {};
    
    if (post) {
      query.post = new Types.ObjectId(post as string);
    }
    
    if (author) {
      query.author = new Types.ObjectId(author as string);
    }

    const [comments, total] = await Promise.all([
      Comment.find(query)
        .populate('author', 'username email')
        .populate('post', 'title slug')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Comment.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      data: {
        comments,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          pages: Math.ceil(total / Number(limit)),
        },
      },
    });
  } catch (error) {
    logger.error('Get all comments error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching comments',
    });
  }
};

export const deleteComment = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const comment = await Comment.findByIdAndDelete(id);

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
  } catch (error) {
    logger.error('Delete comment error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting comment',
    });
  }
};

// Analytics
export const getUserAnalytics = async (req: AuthRequest, res: Response) => {
  try {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const userAnalytics = await User.aggregate([
      {
        $match: {
          createdAt: { $gte: thirtyDaysAgo }
        }
      },
      {
        $group: {
          _id: {
            $dateToString: { format: "%Y-%m-%d", date: "$createdAt" }
          },
          count: { $sum: 1 }
        }
      },
      {
        $sort: { _id: 1 }
      }
    ]);

    res.status(200).json({
      success: true,
      data: userAnalytics,
    });
  } catch (error) {
    logger.error('Get user analytics error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching user analytics',
    });
  }
};

export const getPostAnalytics = async (req: AuthRequest, res: Response) => {
  try {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const postAnalytics = await Post.aggregate([
      {
        $match: {
          createdAt: { $gte: thirtyDaysAgo },
          isDeleted: false
        }
      },
      {
        $group: {
          _id: {
            $dateToString: { format: "%Y-%m-%d", date: "$createdAt" }
          },
          count: { $sum: 1 }
        }
      },
      {
        $sort: { _id: 1 }
      }
    ]);

    res.status(200).json({
      success: true,
      data: postAnalytics,
    });
  } catch (error) {
    logger.error('Get post analytics error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching post analytics',
    });
  }
};