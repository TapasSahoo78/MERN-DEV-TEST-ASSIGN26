import { Router } from 'express';
import { 
  createComment,
  getPostComments,
  getComment,
  updateComment,
  deleteComment,
  toggleLike,
  toggleDislike,
  reportSpam,
  getCommentStats,
  getUserComments,
} from '../controllers/comment.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';
import { requireOwnership } from '../middleware/role.middleware';
import { validateComment } from '../middleware/validation.middleware';
import { activityLogger } from '../middleware/logger.middleware';

const router = Router();

// Public routes
router.get('/post/:postId', getPostComments);
router.get('/:id', getComment);

// Protected routes (require authentication)
router.use(authenticate);

// User comment management
router.post('/', 
  activityLogger('create_comment'),
  validateComment,
  createComment
);

router.put('/:id', 
  activityLogger('update_comment'),
  requireOwnership('comment'),
  validateComment,
  updateComment
);

router.delete('/:id', 
  activityLogger('delete_comment'),
  requireOwnership('comment'),
  deleteComment
);

// Interactions
router.post('/:id/like', 
  activityLogger('toggle_like_comment'),
  toggleLike
);

router.post('/:id/dislike', 
  activityLogger('toggle_dislike_comment'),
  toggleDislike
);

router.post('/:id/report', 
  activityLogger('report_comment'),
  reportSpam
);

// User-specific
router.get('/user/comments', 
  activityLogger('get_user_comments'),
  getUserComments
);

// Admin routes
router.get('/admin/stats', 
  authenticate,
  authorize('admin'),
  activityLogger('get_comment_stats'),
  getCommentStats
);

export default router;