"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const http_1 = __importDefault(require("http"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const morgan_1 = __importDefault(require("morgan"));
const compression_1 = __importDefault(require("compression"));
const cookie_parser_1 = __importDefault(require("cookie-parser"));
const passport_1 = __importDefault(require("passport"));
const express_session_1 = __importDefault(require("express-session"));
const connect_mongo_1 = __importDefault(require("connect-mongo"));
const env_1 = __importDefault(require("./config/env"));
const database_1 = __importDefault(require("./config/database"));
const logger_1 = __importDefault(require("./utils/logger"));
const error_middleware_1 = __importDefault(require("./middleware/error.middleware"));
const rateLimiter_middleware_1 = __importDefault(require("./middleware/rateLimiter.middleware"));
const logger_middleware_1 = __importDefault(require("./middleware/logger.middleware"));
// Import routes
// import authRoutes from './routes/auth.routes';
// import postRoutes from './routes/post.routes';
// import commentRoutes from './routes/comment.routes';
// import adminRoutes from './routes/admin.routes';
const health_routes_1 = __importDefault(require("./routes/health.routes"));
class App {
    constructor() {
        this.app = (0, express_1.default)();
        this.server = http_1.default.createServer(this.app);
        this.port = env_1.default.port;
        this.initializeDatabase();
        this.initializeMiddlewares();
        this.initializePassport();
        this.initializeRoutes();
        this.initializeErrorHandling();
        this.initializeHealthChecks();
    }
    async initializeDatabase() {
        await database_1.default.connect();
    }
    initializeMiddlewares() {
        // Security middleware
        this.app.use((0, helmet_1.default)({
            contentSecurityPolicy: {
                directives: {
                    defaultSrc: ["'self'"],
                    styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
                    fontSrc: ["'self'", "https://fonts.gstatic.com"],
                    imgSrc: ["'self'", "data:", "https:"],
                    scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'"],
                    connectSrc: ["'self'", env_1.default.security.corsOrigin.join(', ')],
                },
            },
        }));
        // CORS configuration
        this.app.use((0, cors_1.default)({
            origin: env_1.default.security.corsOrigin,
            credentials: true,
            methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
            allowedHeaders: [
                'Content-Type',
                'Authorization',
                'X-Requested-With',
                'Accept',
                'Origin',
                'Access-Control-Allow-Headers',
            ],
        }));
        // Body parsers
        this.app.use(express_1.default.json({ limit: '10mb' }));
        this.app.use(express_1.default.urlencoded({ extended: true, limit: '10mb' }));
        this.app.use((0, cookie_parser_1.default)());
        // Compression
        this.app.use((0, compression_1.default)());
        // Session configuration
        this.app.use((0, express_session_1.default)({
            secret: env_1.default.jwt.secret,
            resave: false,
            saveUninitialized: false,
            store: connect_mongo_1.default.create({
                mongoUrl: env_1.default.mongodb.uri,
                ttl: 14 * 24 * 60 * 60, // 14 days
                autoRemove: 'native',
            }),
            cookie: {
                secure: env_1.default.isProduction,
                httpOnly: true,
                maxAge: 14 * 24 * 60 * 60 * 1000, // 14 days
                sameSite: env_1.default.isProduction ? 'strict' : 'lax',
            },
        }));
        // Passport initialization
        this.app.use(passport_1.default.initialize());
        this.app.use(passport_1.default.session());
        // Rate limiting
        this.app.use('/api/', rateLimiter_middleware_1.default);
        // Logging
        if (env_1.default.isDevelopment) {
            this.app.use((0, morgan_1.default)('dev'));
        }
        this.app.use(logger_middleware_1.default);
        // Static files (if needed)
        this.app.use('/uploads', express_1.default.static('uploads'));
        // Request logging
        this.app.use((req, res, next) => {
            logger_1.default.info(`${req.method} ${req.url}`, {
                ip: req.ip,
                userAgent: req.get('user-agent'),
            });
            next();
        });
    }
    initializePassport() {
        // import('./config/passport');
    }
    initializeRoutes() {
        // API routes
        // this.app.use('/api/v1/auth', authRoutes);
        // this.app.use('/api/v1/posts', postRoutes);
        // this.app.use('/api/v1/comments', commentRoutes);
        // this.app.use('/api/v1/admin', adminRoutes);
        this.app.use('/api/health', health_routes_1.default);
        // API documentation route
        this.app.get('/api/docs', (req, res) => {
            res.json({
                message: 'Blog System API Documentation',
                version: '1.0.0',
                endpoints: {
                    auth: '/api/v1/auth',
                    posts: '/api/v1/posts',
                    comments: '/api/v1/comments',
                    admin: '/api/v1/admin',
                },
            });
        });
        // 404 handler for API routes
        this.app.use('/api/*', (req, res) => {
            res.status(404).json({
                success: false,
                message: 'API endpoint not found',
            });
        });
        // Root route
        this.app.get('/', (req, res) => {
            res.json({
                message: 'Welcome to Blog System API',
                documentation: '/api/docs',
                status: 'operational',
                timestamp: new Date().toISOString(),
            });
        });
    }
    initializeErrorHandling() {
        // Catch 404 and forward to error handler
        this.app.use((req, res, next) => {
            const error = new Error(`Not Found - ${req.originalUrl}`);
            error.status = 404;
            next(error);
        });
        // Error handling middleware
        this.app.use(error_middleware_1.default);
        // Unhandled promise rejection handler
        process.on('unhandledRejection', (reason, promise) => {
            logger_1.default.error('Unhandled Rejection at:', promise, 'reason:', reason);
        });
        // Uncaught exception handler
        process.on('uncaughtException', (error) => {
            logger_1.default.error('Uncaught Exception:', error);
            process.exit(1);
        });
    }
    initializeHealthChecks() {
        // Database health check
        this.app.get('/health', async (req, res) => {
            const health = {
                status: 'UP',
                timestamp: new Date().toISOString(),
                uptime: process.uptime(),
                database: database_1.default.getConnectionStatus() ? 'connected' : 'disconnected',
                memory: process.memoryUsage(),
            };
            res.status(200).json(health);
        });
    }
    getServer() {
        return this.server;
    }
    async start() {
        const server = this.app.listen(this.port, () => {
            logger_1.default.info(`
        Server is running!
        Environment: ${env_1.default.nodeEnv}
        Port: ${this.port}
        Database: ${database_1.default.getConnectionStatus() ? 'Connected' : 'Disconnected'}
        API: http://localhost:${this.port}
        Health: http://localhost:${this.port}/health
        Docs: http://localhost:${this.port}/api/docs
      `);
        });
        // Graceful shutdown
        const gracefulShutdown = async (signal) => {
            logger_1.default.info(`${signal} received. Starting graceful shutdown...`);
            server.close(async () => {
                logger_1.default.info('HTTP server closed');
                await database_1.default.disconnect();
                logger_1.default.info('Database disconnected');
                process.exit(0);
            });
            // Force shutdown after 10 seconds
            setTimeout(() => {
                logger_1.default.error('Could not close connections in time, forcefully shutting down');
                process.exit(1);
            }, 10000);
        };
        // Handle termination signals
        process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
        process.on('SIGINT', () => gracefulShutdown('SIGINT'));
    }
}
exports.default = App;
