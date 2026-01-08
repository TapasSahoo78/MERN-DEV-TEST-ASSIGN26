import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth.middleware';
import * as adminController from '../controllers/admin.controller';
import { activityLogger } from '../middleware/logger.middleware';

const router = Router();

// All admin routes require authentication and admin role
router.use(authenticate, authorize('admin'));

// Dashboard stats
router.get('/dashboard/stats',
    activityLogger('get_dashboard_stats'),
    adminController.getDashboardStats
);

// User management
router.get('/users',
    activityLogger('get_all_users'),
    adminController.getAllUsers
);

router.get('/users/:id',
    activityLogger('get_user_by_id'),
    adminController.getUserById
);

router.put('/users/:id',
    activityLogger('update_user'),
    adminController.updateUser
);

router.delete('/users/:id',
    activityLogger('delete_user'),
    adminController.deleteUser
);

router.patch('/users/:id/status',
    activityLogger('toggle_user_status'),
    adminController.toggleUserStatus
);

// Post management
router.get('/posts',
    activityLogger('get_all_posts_admin'),
    adminController.getAllPosts
);

router.get('/posts/:id',
    activityLogger('get_post_by_id_admin'),
    adminController.getPostById
);

router.delete('/posts/:id',
    activityLogger('delete_post_admin'),
    adminController.deletePost
);

router.patch('/posts/:id/status',
    activityLogger('toggle_post_status'),
    adminController.togglePostStatus
);

// Comment management
router.get('/comments',
    activityLogger('get_all_comments'),
    adminController.getAllComments
);

router.delete('/comments/:id',
    activityLogger('delete_comment_admin'),
    adminController.deleteComment
);

// Analytics
router.get('/analytics/users',
    activityLogger('get_user_analytics'),
    adminController.getUserAnalytics
);

router.get('/analytics/posts',
    activityLogger('get_post_analytics'),
    adminController.getPostAnalytics
);

export default router;