import { Router } from 'express';
import passport from 'passport';
import multer from 'multer';
import {
  register,
  login,
  adminLogin,
  refreshToken,
  logout,
  getProfile,
  updateProfile,
  //   changePassword,
  //   forgotPassword,
  //   resetPassword,
  //   verifyEmail,
  //   resendVerification,
  socialLoginCallback,
} from '../controllers/auth.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';
import {
  validateRegister,
  validateLogin,
  validateEmail,
  validateResetPassword,
  validateChangePassword,
  validateProfileUpdate,
} from '../middleware/validation.middleware';
import { apiRateLimiter } from '../middleware/rateLimiter.middleware';

const router = Router();

// Configure multer for file uploads (avatar)
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/avatars');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + '.' + file.originalname.split('.').pop());
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  },
});

// ========== PUBLIC ROUTES ==========

// Rate limiting for auth routes
router.use('/login', apiRateLimiter);
router.use('/register', apiRateLimiter);
router.use('/forgot-password', apiRateLimiter);
router.use('/reset-password', apiRateLimiter);

// Registration
router.post('/register', validateRegister, register);

// Login
router.post('/login', validateLogin, login);

// Admin Login
router.post('/admin/login', validateLogin, adminLogin);

// Token Refresh
router.post('/refresh', refreshToken);

// // Password Recovery
// router.post('/forgot-password', validateEmail, forgotPassword);
// router.post('/reset-password', validateResetPassword, resetPassword);

// // Email Verification
// router.post('/verify-email', verifyEmail);
// router.post('/resend-verification', validateEmail, resendVerification);

// ========== SOCIAL AUTH ROUTES ==========

// Google OAuth
router.get('/google',
  passport.authenticate('google', {
    scope: ['profile', 'email'],
    session: false,
  })
);

router.get('/google/callback',
  passport.authenticate('google', {
    session: false,
    failureRedirect: '/login',
  }),
  socialLoginCallback
);

// Facebook OAuth
router.get('/facebook',
  passport.authenticate('facebook', {
    scope: ['email'],
    session: false,
  })
);

router.get('/facebook/callback',
  passport.authenticate('facebook', {
    session: false,
    failureRedirect: '/login',
  }),
  socialLoginCallback
);

// ========== PROTECTED ROUTES ==========

// All protected routes require authentication
router.use(authenticate);

// Logout
router.post('/logout', logout);

// Get Profile
router.get('/profile', getProfile);

// Update Profile
router.put('/profile', upload.single('avatar'), validateProfileUpdate, updateProfile);

// Change Password
// router.put('/change-password', validateChangePassword, changePassword);

// Admin-only routes
router.get('/admin/users', authorize('admin'), (req, res) => {
  // Admin user list endpoint
  res.json({ message: 'Admin user list' });
});

export default router;