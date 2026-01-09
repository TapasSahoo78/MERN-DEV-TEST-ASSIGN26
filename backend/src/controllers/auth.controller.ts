import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import User, { IUser } from '../models/User';
import Token from '../models/Token';
import { AuthRequest } from '../middleware/auth.middleware';
import config from '../config/env';
import logger from '../utils/logger';
import { validateRegister, validateLogin, validateEmail, validateResetPassword } from '../middleware/validation.middleware';

// Generate JWT Token
const generateToken = (userId: string, type: 'access' | 'refresh'): string => {
  const secret = type === 'access' ? config.jwt.secret : config.jwt.refreshSecret;
  const expiresIn = type === 'access' ? config.jwt.accessExpiresIn : config.jwt.refreshExpiresIn;

  return jwt.sign(
    {
      userId,
      type,
      iat: Math.floor(Date.now() / 1000)
    },
    secret,
    { expiresIn }
  );
};

// Generate auth response
const generateAuthResponse = (user: IUser) => {
  const accessToken = generateToken(user._id.toString(), 'access');
  const refreshToken = generateToken(user._id.toString(), 'refresh');

  return {
    user: {
      _id: user._id,
      username: user.username,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
      bio: user.bio,
      isActive: user.isActive,
      emailVerified: user.emailVerified,
      createdAt: user.createdAt,
    },
    tokens: {
      access: accessToken,
      refresh: refreshToken,
    },
  };
};

// User Registration
export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const { username, email, password } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({
      $or: [{ email }, { username }]
    });

    if (existingUser) {
      res.status(400).json({
        success: false,
        message: existingUser.email === email
          ? 'Email already registered'
          : 'Username already taken',
      });
      return;
    }

    // Create new user
    const user = new User({
      username,
      email: email.toLowerCase(),
      password,
      role: 'user',
      isActive: true,
      emailVerified: false,
    });

    await user.save();

    // Generate verification token
    const verificationToken = crypto.randomBytes(32).toString('hex');
    const hashedToken = crypto
      .createHash('sha256')
      .update(verificationToken)
      .digest('hex');

    await Token.create({
      userId: user._id,
      token: hashedToken,
      type: 'email-verification',
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
    });

    // Send verification email
    const verificationUrl = `${config.clientUrl}/verify-email?token=${verificationToken}`;

    await sendEmail({
      to: user.email,
      subject: 'Verify Your Email Address',
      template: 'email-verification',
      context: {
        username: user.username,
        verificationUrl,
      },
    });

    // Generate auth response
    const authResponse = generateAuthResponse(user);

    logger.info(`New user registered: ${user.email}`);

    res.status(201).json({
      success: true,
      message: 'Registration successful. Please check your email to verify your account.',
      data: authResponse,
    });
  } catch (error: any) {
    logger.error('Registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Registration failed. Please try again.',
    });
  }
};

// User Login
export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    // Find user
    const user = await User.findOne({ email: email.toLowerCase() })
      .select('+password +isActive +emailVerified');

    if (!user) {
      res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
      return;
    }

    // Check if account is active
    if (!user.isActive) {
      res.status(403).json({
        success: false,
        message: 'Your account has been deactivated. Please contact support.',
      });
      return;
    }

    // Check password
    const isPasswordValid = await bcrypt.compare(password, user.password || '');
    if (!isPasswordValid) {
      res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
      return;
    }

    // Update last login
    user.lastLogin = new Date();
    await user.save();

    // Generate auth response
    const authResponse = generateAuthResponse(user);

    logger.info(`User logged in: ${user.email} (${user.role})`);

    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: authResponse,
    });
  } catch (error: any) {
    logger.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Login failed. Please try again.',
    });
  }
};

// Admin Login (with stricter requirements)
export const adminLogin = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    // Find admin user
    const user = await User.findOne({
      email: email.toLowerCase(),
      role: 'admin'
    }).select('+password +isActive +emailVerified');

    if (!user) {
      res.status(401).json({
        success: false,
        message: 'Admin access only',
      });
      return;
    }

    // Check if account is active
    if (!user.isActive) {
      res.status(403).json({
        success: false,
        message: 'Admin account deactivated',
      });
      return;
    }

    // Check email verification
    if (!user.emailVerified) {
      res.status(403).json({
        success: false,
        message: 'Please verify your email address first',
      });
      return;
    }

    // Check password
    const isPasswordValid = await bcrypt.compare(password, user.password || '');
    if (!isPasswordValid) {
      res.status(401).json({
        success: false,
        message: 'Invalid credentials',
      });
      return;
    }

    // Generate admin-specific tokens (longer expiry)
    const accessToken = jwt.sign(
      {
        userId: user._id.toString(),
        role: 'admin',
        type: 'access',
        iat: Math.floor(Date.now() / 1000)
      },
      config.jwt.secret,
      { expiresIn: '24h' }
    );

    const refreshToken = jwt.sign(
      {
        userId: user._id.toString(),
        role: 'admin',
        type: 'refresh',
        iat: Math.floor(Date.now() / 1000)
      },
      config.jwt.refreshSecret,
      { expiresIn: '30d' }
    );

    // Update last login
    user.lastLogin = new Date();
    await user.save();

    logger.info(`Admin logged in: ${user.email}`);

    res.status(200).json({
      success: true,
      message: 'Admin login successful',
      data: {
        user: {
          _id: user._id,
          username: user.username,
          email: user.email,
          role: user.role,
          avatar: user.avatar,
          isActive: user.isActive,
          emailVerified: user.emailVerified,
        },
        tokens: {
          access: accessToken,
          refresh: refreshToken,
        },
      },
    });
  } catch (error: any) {
    logger.error('Admin login error:', error);
    res.status(500).json({
      success: false,
      message: 'Admin login failed',
    });
  }
};

// Refresh Token
export const refreshToken = async (req: Request, res: Response): Promise<void> => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      res.status(400).json({
        success: false,
        message: 'Refresh token is required',
      });
      return;
    }

    // Verify refresh token
    const decoded = jwt.verify(refreshToken, config.jwt.refreshSecret) as any;

    if (decoded.type !== 'refresh') {
      res.status(401).json({
        success: false,
        message: 'Invalid token type',
      });
      return;
    }

    // Check if user exists and is active
    const user = await User.findOne({
      _id: decoded.userId,
      isActive: true
    });

    if (!user) {
      res.status(401).json({
        success: false,
        message: 'User not found or inactive',
      });
      return;
    }

    // Generate new access token
    const newAccessToken = generateToken(user._id.toString(), 'access');

    res.status(200).json({
      success: true,
      data: {
        access: newAccessToken,
      },
    });
  } catch (error: any) {
    if (error.name === 'TokenExpiredError') {
      res.status(401).json({
        success: false,
        message: 'Refresh token expired',
      });
    } else if (error.name === 'JsonWebTokenError') {
      res.status(401).json({
        success: false,
        message: 'Invalid refresh token',
      });
    } else {
      logger.error('Refresh token error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to refresh token',
      });
    }
  }
};

// Logout
export const logout = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    // Invalidate refresh token (optional - depends on your token strategy)
    // For JWT without blacklist, we just return success
    // For enhanced security, you can implement token blacklisting

    res.status(200).json({
      success: true,
      message: 'Logout successful',
    });
  } catch (error: any) {
    logger.error('Logout error:', error);
    res.status(500).json({
      success: false,
      message: 'Logout failed',
    });
  }
};

// Get Current User Profile
export const getProfile = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const user = await User.findById(req.user?._id).select('-password -refreshTokens');

    if (!user) {
      res.status(404).json({
        success: false,
        message: 'User not found',
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error: any) {
    logger.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch profile',
    });
  }
};

// Update Profile
export const updateProfile = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { username, bio } = req.body;
    const avatar = req.file?.path; // If using multer for file upload

    const updateData: any = {};
    if (username) updateData.username = username;
    if (bio !== undefined) updateData.bio = bio;
    if (avatar) updateData.avatar = avatar;

    // Check if username is taken
    if (username && username !== req.user?.username) {
      const existingUser = await User.findOne({
        username,
        _id: { $ne: req.user?._id }
      });

      if (existingUser) {
        res.status(400).json({
          success: false,
          message: 'Username already taken',
        });
        return;
      }
    }

    const user = await User.findByIdAndUpdate(
      req.user?._id,
      updateData,
      { new: true, runValidators: true }
    ).select('-password -refreshTokens');

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: user,
    });
  } catch (error: any) {
    logger.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update profile',
    });
  }
};

// // Change Password
// export const changePassword = async (req: AuthRequest, res: Response): Promise<void> => {
//   try {
//     const { currentPassword, newPassword } = req.body;

//     const user = await User.findById(req.user?._id).select('+password');

//     if (!user) {
//       res.status(404).json({
//         success: false,
//         message: 'User not found',
//       });
//       return;
//     }

//     // Verify current password
//     const isPasswordValid = await bcrypt.compare(currentPassword, user.password || '');
//     if (!isPasswordValid) {
//       res.status(400).json({
//         success: false,
//         message: 'Current password is incorrect',
//       });
//       return;
//     }

//     // Update password
//     user.password = newPassword;
//     await user.save();

//     // Invalidate all refresh tokens (optional)
//     // user.refreshTokens = [];
//     // await user.save();

//     logger.info(`Password changed for user: ${user.email}`);

//     res.status(200).json({
//       success: true,
//       message: 'Password changed successfully',
//     });
//   } catch (error: any) {
//     logger.error('Change password error:', error);
//     res.status(500).json({
//       success: false,
//       message: 'Failed to change password',
//     });
//   }
// };

// // Forgot Password
// export const forgotPassword = async (req: Request, res: Response): Promise<void> => {
//   try {
//     const { email } = req.body;

//     const user = await User.findOne({ email: email.toLowerCase() });

//     if (!user) {
//       // Don't reveal that user doesn't exist (security)
//       res.status(200).json({
//         success: true,
//         message: 'If an account exists with this email, you will receive a password reset link',
//       });
//       return;
//     }

//     // Generate reset token
//     const resetToken = crypto.randomBytes(32).toString('hex');
//     const hashedToken = crypto
//       .createHash('sha256')
//       .update(resetToken)
//       .digest('hex');

//     // Save token to database
//     await Token.create({
//       userId: user._id,
//       token: hashedToken,
//       type: 'password-reset',
//       expiresAt: new Date(Date.now() + 30 * 60 * 1000), // 30 minutes
//     });

//     // Send reset email
//     const resetUrl = `${config.clientUrl}/reset-password?token=${resetToken}`;

//     await sendEmail({
//       to: user.email,
//       subject: 'Reset Your Password',
//       template: 'password-reset',
//       context: {
//         username: user.username,
//         resetUrl,
//       },
//     });

//     logger.info(`Password reset requested for: ${user.email}`);

//     res.status(200).json({
//       success: true,
//       message: 'Password reset email sent',
//     });
//   } catch (error: any) {
//     logger.error('Forgot password error:', error);
//     res.status(500).json({
//       success: false,
//       message: 'Failed to process password reset request',
//     });
//   }
// };

// // Reset Password
// export const resetPassword = async (req: Request, res: Response): Promise<void> => {
//   try {
//     const { token, password } = req.body;

//     // Hash the token
//     const hashedToken = crypto
//       .createHash('sha256')
//       .update(token)
//       .digest('hex');

//     // Find valid token
//     const tokenDoc = await Token.findOne({
//       token: hashedToken,
//       type: 'password-reset',
//       expiresAt: { $gt: new Date() },
//     });

//     if (!tokenDoc) {
//       res.status(400).json({
//         success: false,
//         message: 'Invalid or expired reset token',
//       });
//       return;
//     }

//     // Find user
//     const user = await User.findById(tokenDoc.userId);
//     if (!user) {
//       res.status(404).json({
//         success: false,
//         message: 'User not found',
//       });
//       return;
//     }

//     // Update password
//     user.password = password;
//     await user.save();

//     // Delete all reset tokens for this user
//     await Token.deleteMany({
//       userId: user._id,
//       type: 'password-reset',
//     });

//     logger.info(`Password reset for user: ${user.email}`);

//     res.status(200).json({
//       success: true,
//       message: 'Password reset successful',
//     });
//   } catch (error: any) {
//     logger.error('Reset password error:', error);
//     res.status(500).json({
//       success: false,
//       message: 'Failed to reset password',
//     });
//   }
// };

// // Verify Email
// export const verifyEmail = async (req: Request, res: Response): Promise<void> => {
//   try {
//     const { token } = req.body;

//     // Hash the token
//     const hashedToken = crypto
//       .createHash('sha256')
//       .update(token)
//       .digest('hex');

//     // Find valid token
//     const tokenDoc = await Token.findOne({
//       token: hashedToken,
//       type: 'email-verification',
//       expiresAt: { $gt: new Date() },
//     });

//     if (!tokenDoc) {
//       res.status(400).json({
//         success: false,
//         message: 'Invalid or expired verification token',
//       });
//       return;
//     }

//     // Find user
//     const user = await User.findById(tokenDoc.userId);
//     if (!user) {
//       res.status(404).json({
//         success: false,
//         message: 'User not found',
//       });
//       return;
//     }

//     // Update user
//     user.emailVerified = true;
//     await user.save();

//     // Delete verification token
//     await Token.deleteMany({
//       userId: user._id,
//       type: 'email-verification',
//     });

//     logger.info(`Email verified for user: ${user.email}`);

//     res.status(200).json({
//       success: true,
//       message: 'Email verified successfully',
//     });
//   } catch (error: any) {
//     logger.error('Verify email error:', error);
//     res.status(500).json({
//       success: false,
//       message: 'Failed to verify email',
//     });
//   }
// };

// // Resend Verification Email
// export const resendVerification = async (req: Request, res: Response): Promise<void> => {
//   try {
//     const { email } = req.body;

//     const user = await User.findOne({ email: email.toLowerCase() });

//     if (!user) {
//       res.status(404).json({
//         success: false,
//         message: 'User not found',
//       });
//       return;
//     }

//     if (user.emailVerified) {
//       res.status(400).json({
//         success: false,
//         message: 'Email already verified',
//       });
//       return;
//     }

//     // Delete any existing verification tokens
//     await Token.deleteMany({
//       userId: user._id,
//       type: 'email-verification',
//     });

//     // Generate new verification token
//     const verificationToken = crypto.randomBytes(32).toString('hex');
//     const hashedToken = crypto
//       .createHash('sha256')
//       .update(verificationToken)
//       .digest('hex');

//     await Token.create({
//       userId: user._id,
//       token: hashedToken,
//       type: 'email-verification',
//       expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
//     });

//     // Send verification email
//     const verificationUrl = `${config.clientUrl}/verify-email?token=${verificationToken}`;

//     await sendEmail({
//       to: user.email,
//       subject: 'Verify Your Email Address',
//       template: 'email-verification',
//       context: {
//         username: user.username,
//         verificationUrl,
//       },
//     });

//     res.status(200).json({
//       success: true,
//       message: 'Verification email sent',
//     });
//   } catch (error: any) {
//     logger.error('Resend verification error:', error);
//     res.status(500).json({
//       success: false,
//       message: 'Failed to resend verification email',
//     });
//   }
// };

// Social Login Callback (for Google/Facebook)
export const socialLoginCallback = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: 'Social authentication failed',
      });
      return;
    }

    // Generate tokens
    const authResponse = generateAuthResponse(req.user as IUser);

    // Redirect to frontend with tokens
    const redirectUrl = `${config.clientUrl}/auth/callback?access=${authResponse.tokens.access}&refresh=${authResponse.tokens.refresh}`;

    res.redirect(redirectUrl);
  } catch (error: any) {
    logger.error('Social login callback error:', error);
    res.redirect(`${config.clientUrl}/login?error=social_auth_failed`);
  }
};