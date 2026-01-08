import passport from 'passport';
import { Strategy as LocalStrategy } from 'passport-local';
import { Strategy as JwtStrategy, ExtractJwt, StrategyOptionsWithRequest } from 'passport-jwt';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { Strategy as FacebookStrategy } from 'passport-facebook';
import User, { IUser } from '../models/User';
import config from './env';
import logger from '../utils/logger';

// Local Strategy
passport.use(
    new LocalStrategy(
        {
            usernameField: 'email',
            passwordField: 'password',
        },
        async (email, password, done) => {
            try {
                const user = await User.findOne({ email, isActive: true });

                if (!user) {
                    return done(null, false, { message: 'Invalid email or password' });
                }

                if (!user.password) {
                    return done(null, false, { message: 'Please use social login' });
                }

                const isMatch = await user.comparePassword(password);
                if (!isMatch) {
                    return done(null, false, { message: 'Invalid email or password' });
                }

                return done(null, user);
            } catch (error) {
                logger.error('Local strategy error:', error);
                return done(error);
            }
        }
    )
);

// JWT Strategy
const jwtOptions: StrategyOptionsWithRequest = {
    jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
    secretOrKey: config.jwt.secret,
    ignoreExpiration: false,
    passReqToCallback: true,
};

passport.use(
    new JwtStrategy(jwtOptions, async (req: any, payload: any, done: any) => {
        try {
            const user = await User.findOne({
                _id: payload.userId,
                isActive: true
            }).select('-password -refreshTokens');

            if (!user) {
                return done(null, false, { message: 'User not found' });
            }

            req.user = user;
            return done(null, user);
        } catch (error) {
            logger.error('JWT strategy error:', error);
            return done(error, false);
        }
    })
);

// Google OAuth Strategy
if (config.oauth.google.clientId && config.oauth.google.clientSecret) {
    passport.use(
        new GoogleStrategy(
            {
                clientID: config.oauth.google.clientId,
                clientSecret: config.oauth.google.clientSecret,
                callbackURL: '/api/auth/google/callback',
                scope: ['profile', 'email'],
                passReqToCallback: true,
            },
            async (req, accessToken, refreshToken, profile, done) => {
                try {
                    let user = await User.findOne({ googleId: profile.id });

                    if (!user) {
                        // Check if user exists with same email
                        user = await User.findOne({ email: profile.emails?.[0].value });

                        if (user) {
                            // Link Google account to existing user
                            user.googleId = profile.id;
                            await user.save();
                        } else {
                            // Create new user
                            user = await User.create({
                                googleId: profile.id,
                                email: profile.emails?.[0].value,
                                username: profile.displayName || profile.emails?.[0].value.split('@')[0],
                                isActive: true,
                            });
                        }
                    }

                    return done(null, user);
                } catch (error) {
                    logger.error('Google OAuth error:', error);
                    return done(error);
                }
            }
        )
    );
} else {
    logger.warn('Google OAuth credentials not configured');
}

// Facebook OAuth Strategy
if (config.oauth.facebook.clientId && config.oauth.facebook.clientSecret) {
    passport.use(
        new FacebookStrategy(
            {
                clientID: config.oauth.facebook.clientId,
                clientSecret: config.oauth.facebook.clientSecret,
                callbackURL: '/api/auth/facebook/callback',
                profileFields: ['id', 'emails', 'name', 'displayName'],
                passReqToCallback: true,
            },
            async (req, accessToken, refreshToken, profile, done) => {
                try {
                    let user = await User.findOne({ facebookId: profile.id });

                    if (!user) {
                        // Check if user exists with same email
                        const email = profile.emails?.[0].value;
                        if (email) {
                            user = await User.findOne({ email });
                        }

                        if (user) {
                            // Link Facebook account to existing user
                            user.facebookId = profile.id;
                            await user.save();
                        } else {
                            // Create new user
                            user = await User.create({
                                facebookId: profile.id,
                                email: email || `${profile.id}@facebook.com`,
                                username: profile.displayName || profile.name?.givenName || `fb_${profile.id}`,
                                isActive: true,
                            });
                        }
                    }

                    return done(null, user);
                } catch (error) {
                    logger.error('Facebook OAuth error:', error);
                    return done(error);
                }
            }
        )
    );
} else {
    logger.warn('Facebook OAuth credentials not configured');
}

// Serialize/Deserialize user for session
passport.serializeUser((user: any, done) => {
    done(null, user.id);
});

passport.deserializeUser(async (id: string, done) => {
    try {
        const user = await User.findById(id).select('-password -refreshTokens');
        done(null, user);
    } catch (error) {
        done(error);
    }
});

export default passport;