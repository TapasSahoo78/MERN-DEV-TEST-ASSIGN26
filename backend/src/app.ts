import express, { Application, Request, Response, NextFunction } from 'express';
import http, { Server } from 'http';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import passport from 'passport';
import session from 'express-session';
import MongoStore from 'connect-mongo';

import config from './config/env';
import database from './config/database';
import logger from './utils/logger';
import errorHandler from './middleware/error.middleware';
import rateLimiter from './middleware/rateLimiter.middleware';
import requestLogger from './middleware/logger.middleware';

// Import routes
import authRoutes from './routes/auth.routes';
// import postRoutes from './routes/post.routes';
// import commentRoutes from './routes/comment.routes';
// import adminRoutes from './routes/admin.routes';
import healthRoutes from './routes/health.routes';

class App {
    public app: Application;
    private server: Server;
    private readonly port: number;

    constructor() {
        this.app = express();
        this.server = http.createServer(this.app);
        this.port = config.port;

        this.initializeDatabase();
        this.initializeMiddlewares();
        this.initializePassport();
        this.initializeRoutes();
        this.initializeErrorHandling();
        this.initializeHealthChecks();
    }

    private async initializeDatabase(): Promise<void> {
        await database.connect();
    }

    private initializeMiddlewares(): void {
        // Security middleware
        this.app.use(helmet({
            contentSecurityPolicy: {
                directives: {
                    defaultSrc: ["'self'"],
                    styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
                    fontSrc: ["'self'", "https://fonts.gstatic.com"],
                    imgSrc: ["'self'", "data:", "https:"],
                    scriptSrc: ["'self'", "'unsafe-inline'"],
                    connectSrc: ["'self'", "http://localhost:3000", "ws://localhost:3000"],
                },
            },
            crossOriginEmbedderPolicy: false,
            crossOriginResourcePolicy: { policy: "cross-origin" },
        }));

        // CORS configuration - VERY IMPORTANT
        const corsOptions = {
            origin: (origin: string | undefined, callback: Function) => {
                // Allow requests with no origin (like mobile apps or curl requests)
                if (!origin) return callback(null, true);

                const allowedOrigins = [
                    'http://localhost:3000',
                    'http://localhost:3001',
                    'http://127.0.0.1:3000',
                    'http://127.0.0.1:3001',
                    'https://your-production-domain.com', // Add your production domain
                ];

                if (allowedOrigins.indexOf(origin) !== -1 || process.env.NODE_ENV === 'development') {
                    callback(null, true);
                } else {
                    callback(new Error('Not allowed by CORS'));
                }
            },
            credentials: true, // Allow cookies to be sent
            methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
            allowedHeaders: [
                'Content-Type',
                'Authorization',
                'X-Requested-With',
                'Accept',
                'Origin',
                'Access-Control-Allow-Headers',
                'Access-Control-Request-Headers',
                'Access-Control-Request-Method',
                'X-Refresh-Token',
            ],
            exposedHeaders: ['Content-Range', 'X-Content-Range', 'Authorization', 'X-Refresh-Token'],
            maxAge: 86400, // 24 hours
        };

        // Handle preflight requests
        this.app.options('*', cors(corsOptions));
        this.app.use(cors(corsOptions));

        // Body parsers
        this.app.use(express.json({ limit: '10mb' }));
        this.app.use(express.urlencoded({ extended: true, limit: '10mb' }));
        this.app.use(cookieParser());

        // Compression
        this.app.use(compression());

        // Session configuration
        this.app.use(
            session({
                secret: config.jwt.secret,
                resave: false,
                saveUninitialized: false,
                store: MongoStore.create({
                    mongoUrl: config.mongodb.uri,
                    ttl: 14 * 24 * 60 * 60, // 14 days
                    autoRemove: 'native',
                }),
                cookie: {
                    secure: config.isProduction,
                    httpOnly: true,
                    maxAge: 14 * 24 * 60 * 60 * 1000, // 14 days
                    sameSite: config.isProduction ? 'strict' : 'lax',
                },
            })
        );

        // Passport initialization
        this.app.use(passport.initialize());
        this.app.use(passport.session());

        // Rate limiting
        this.app.use('/api/', rateLimiter);

        // Logging
        if (config.isDevelopment) {
            this.app.use(morgan('dev'));
        }
        this.app.use(requestLogger);

        // Static files
        this.app.use('/uploads', express.static('uploads'));

        // Request logging
        this.app.use((req: Request, res: Response, next: NextFunction) => {
            logger.info(`${req.method} ${req.url}`, {
                ip: req.ip,
                userAgent: req.get('user-agent'),
                origin: req.get('origin'),
            });
            next();
        });
    }

    private initializePassport(): void {
        // import('./config/passport');
    }

    private initializeRoutes(): void {
        // API routes
        this.app.use('/api/auth', authRoutes);
        // this.app.use('/api/posts', postRoutes);
        // this.app.use('/api/comments', commentRoutes);
        // this.app.use('/api/admin', adminRoutes);
        this.app.use('/api/health', healthRoutes);

        // API documentation route
        this.app.get('/api/docs', (req: Request, res: Response) => {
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
        // this.app.use('/api/*', (req: Request, res: Response) => {
        //     res.status(404).json({
        //         success: false,
        //         message: 'API endpoint not found',
        //     });
        // });

        // Root route
        this.app.get('/', (req: Request, res: Response) => {
            res.json({
                message: 'Welcome to Blog System API',
                documentation: '/api/docs',
                status: 'operational',
                timestamp: new Date().toISOString(),
            });
        });
    }

    private initializeErrorHandling(): void {
        // Catch 404 and forward to error handler
        this.app.use((req: Request, res: Response, next: NextFunction) => {
            const error = new Error(`Not Found - ${req.originalUrl}`);
            (error as any).status = 404;
            next(error);
        });

        // Error handling middleware
        this.app.use(errorHandler);

        // Unhandled promise rejection handler
        process.on('unhandledRejection', (reason: Error, promise: Promise<any>) => {
            logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
        });

        // Uncaught exception handler
        process.on('uncaughtException', (error: Error) => {
            logger.error('Uncaught Exception:', error);
            process.exit(1);
        });
    }

    private initializeHealthChecks(): void {
        // Database health check
        this.app.get('/health', async (req: Request, res: Response) => {
            const health = {
                status: 'UP',
                timestamp: new Date().toISOString(),
                uptime: process.uptime(),
                database: database.getConnectionStatus() ? 'connected' : 'disconnected',
                memory: process.memoryUsage(),
            };

            res.status(200).json(health);
        });
    }

    getServer(): Server {
        return this.server;
    }

    public async start(): Promise<void> {
        const server = this.app.listen(this.port, () => {
            logger.info(`
        Server is running!
        Environment: ${config.nodeEnv}
        Port: ${this.port}
        Database: ${database.getConnectionStatus() ? 'Connected' : 'Disconnected'}
        API: http://localhost:${this.port}
        Health: http://localhost:${this.port}/health
        Docs: http://localhost:${this.port}/api/docs
      `);
        });

        // Graceful shutdown
        const gracefulShutdown = async (signal: string) => {
            logger.info(`${signal} received. Starting graceful shutdown...`);

            server.close(async () => {
                logger.info('HTTP server closed');
                await database.disconnect();
                logger.info('Database disconnected');
                process.exit(0);
            });

            // Force shutdown after 10 seconds
            setTimeout(() => {
                logger.error('Could not close connections in time, forcefully shutting down');
                process.exit(1);
            }, 10000);
        };

        // Handle termination signals
        process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
        process.on('SIGINT', () => gracefulShutdown('SIGINT'));
    }
}

export default App;