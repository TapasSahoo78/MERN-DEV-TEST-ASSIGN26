"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const zod_1 = require("zod");
const dotenv_1 = __importDefault(require("dotenv"));
const path_1 = __importDefault(require("path"));
// Load environment variables based on NODE_ENV
const envFile = process.env.NODE_ENV === 'production'
    ? '.env.production'
    : process.env.NODE_ENV === 'test'
        ? '.env.test'
        : '.env.development';
dotenv_1.default.config({
    path: path_1.default.resolve(process.cwd(), envFile)
});
// Define environment variables schema
const envSchema = zod_1.z.object({
    // Server
    NODE_ENV: zod_1.z.enum(['development', 'production', 'test']).default('development'),
    PORT: zod_1.z.string().transform(Number).default(5000),
    // MongoDB
    MONGODB_URI: zod_1.z.string().min(1, 'MongoDB URI is required'),
    MONGODB_URI_TEST: zod_1.z.string().optional(),
    // JWT
    JWT_SECRET: zod_1.z.string().min(32, 'JWT secret must be at least 32 characters'),
    JWT_REFRESH_SECRET: zod_1.z.string().min(32, 'JWT refresh secret must be at least 32 characters'),
    JWT_ACCESS_EXPIRES_IN: zod_1.z.string().default('15m'),
    JWT_REFRESH_EXPIRES_IN: zod_1.z.string().default('7d'),
    // OAuth
    GOOGLE_CLIENT_ID: zod_1.z.string().optional(),
    GOOGLE_CLIENT_SECRET: zod_1.z.string().optional(),
    FACEBOOK_CLIENT_ID: zod_1.z.string().optional(),
    FACEBOOK_CLIENT_SECRET: zod_1.z.string().optional(),
    // Rate Limiting
    RATE_LIMIT_WINDOW_MS: zod_1.z.string().transform(Number).default(900000), // 15 minutes
    RATE_LIMIT_MAX_REQUESTS: zod_1.z.string().transform(Number).default(100),
    // Security
    CORS_ORIGIN: zod_1.z.string().default('http://localhost:3000'),
    NODE_TLS_REJECT_UNAUTHORIZED: zod_1.z.enum(['0', '1']).default('1').transform(val => val === '1'),
    // Logging
    LOG_LEVEL: zod_1.z.enum(['error', 'warn', 'info', 'http', 'debug']).default('info'),
});
// Validate environment variables
let envConfig;
try {
    envConfig = envSchema.parse(process.env);
    console.log(`Environment validated successfully (${envConfig.NODE_ENV})`);
}
catch (error) {
    if (error instanceof zod_1.z.ZodError) {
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
exports.default = config;
