import { Request, Response, NextFunction } from 'express';
import { AuthRequest } from './auth.middleware';
import User from '../models/User';

// Role-based access control
export const requireRole = (roles: string | string[]) => {
  return async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const user = req.user;
      
      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'Authentication required',
        });
      }

      const userRoles = Array.isArray(roles) ? roles : [roles];
      
      if (!userRoles.includes(user.role)) {
        return res.status(403).json({
          success: false,
          message: 'Insufficient permissions',
        });
      }

      // Check if user is active
      const dbUser = await User.findById(user._id);
      if (!dbUser?.isActive) {
        return res.status(403).json({
          success: false,
          message: 'Account is deactivated',
        });
      }

      next();
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error checking permissions',
      });
    }
  };
};

// Resource ownership check
export const requireOwnership = (resourceType: 'post' | 'comment') => {
  return async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const user = req.user;
      const { id } = req.params;

      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'Authentication required',
        });
      }

      // Admins bypass ownership check
      if (user.role === 'admin') {
        return next();
      }

      // Check ownership based on resource type
      let resource;
      
      switch (resourceType) {
        case 'post':
        //   resource = await mongoose.model('Post').findById(id);
          break;
        case 'comment':
        //   resource = await mongoose.model('Comment').findById(id);
          break;
      }

      if (!resource) {
        return res.status(404).json({
          success: false,
          message: `${resourceType} not found`,
        });
      }

      // Check if user owns the resource
      if (resource.author.toString() !== user._id.toString()) {
        return res.status(403).json({
          success: false,
          message: `You can only modify your own ${resourceType}s`,
        });
      }

      next();
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error checking ownership',
      });
    }
  };
};