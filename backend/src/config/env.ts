import { z } from 'zod';
import dotenv from 'dotenv';
import path from 'path';

// Load environment variables based on NODE_ENV
const envFile = process.env.NODE_ENV === 'production'
    ? '.env.production'
    : process.env.NODE_ENV === 'test'
        ? '.env.test'
        : '.env.development';

dotenv.config({
    path: path.resolve(process.cwd(), envFile)
});

// Define environment variables schema
const envSchema = z.object({
    // Server
    NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
    PORT: z.string().transform(Number).default(5000),

    // MongoDB
    MONGODB_URI: z.string().min(1, 'MongoDB URI is required'),
    MONGODB_URI_TEST: z.string().optional(),

    // JWT
    JWT_SECRET: z.string().min(32, 'JWT secret must be at least 32 characters'),
    JWT_REFRESH_SECRET: z.string().min(32, 'JWT refresh secret must be at least 32 characters'),
    JWT_ACCESS_EXPIRES_IN: z.string().default('15m'),
    JWT_REFRESH_EXPIRES_IN: z.string().default('7d'),

    // OAuth
    GOOGLE_CLIENT_ID: z.string().optional(),
    GOOGLE_CLIENT_SECRET: z.string().optional(),
    FACEBOOK_CLIENT_ID: z.string().optional(),
    FACEBOOK_CLIENT_SECRET: z.string().optional(),

    // Rate Limiting
    RATE_LIMIT_WINDOW_MS: z.string().transform(Number).default(900000), // 15 minutes
    RATE_LIMIT_MAX_REQUESTS: z.string().transform(Number).default(100),

    // Security
    CORS_ORIGIN: z.string().default('http://localhost:3000'),
    NODE_TLS_REJECT_UNAUTHORIZED: z.enum(['0', '1']).default('1').transform(val => val === '1'),

    // Logging
    LOG_LEVEL: z.enum(['error', 'warn', 'info', 'http', 'debug']).default('info'),
});

// Validate environment variables
let envConfig: z.infer<typeof envSchema>;

try {
    envConfig = envSchema.parse(process.env);
    console.log(`Environment validated successfully (${envConfig.NODE_ENV})`);
} catch (error) {
    if (error instanceof z.ZodError) {
        const errorMessages = error.issues
            .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
            .join('\n');

        console.error('Environment validation failed:\n' + errorMessages);
        process.exit(1);
    }

    throw error;
}

// Export typed environment configuration
const config = {
    // Server
    nodeEnv: envConfig.NODE_ENV,
    port: envConfig.PORT,
    isDevelopment: envConfig.NODE_ENV === 'development',
    isProduction: envConfig.NODE_ENV === 'production',
    isTest: envConfig.NODE_ENV === 'test',

    // Database
    mongodb: {
        uri: envConfig.MONGODB_URI,
        testUri: envConfig.MONGODB_URI_TEST,
    },

    // JWT
    jwt: {
        secret: envConfig.JWT_SECRET,
        refreshSecret: envConfig.JWT_REFRESH_SECRET,
        accessExpiresIn: envConfig.JWT_ACCESS_EXPIRES_IN,
        refreshExpiresIn: envConfig.JWT_REFRESH_EXPIRES_IN,
    },

    // OAuth
    oauth: {
        google: {
            clientId: envConfig.GOOGLE_CLIENT_ID,
            clientSecret: envConfig.GOOGLE_CLIENT_SECRET,
        },
        facebook: {
            clientId: envConfig.FACEBOOK_CLIENT_ID,
            clientSecret: envConfig.FACEBOOK_CLIENT_SECRET,
        },
    },

    // Rate Limiting
    rateLimit: {
        windowMs: envConfig.RATE_LIMIT_WINDOW_MS,
        max: envConfig.RATE_LIMIT_MAX_REQUESTS,
    },

    // Security
    security: {
        corsOrigin: envConfig.CORS_ORIGIN.split(','),
        rejectUnauthorized: envConfig.NODE_TLS_REJECT_UNAUTHORIZED,
    },

    // Logging
    logging: {
        level: envConfig.LOG_LEVEL,
    }
};

export type Config = typeof config;
export default config;