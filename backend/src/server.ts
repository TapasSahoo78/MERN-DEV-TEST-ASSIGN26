import 'module-alias/register';
import 'reflect-metadata';

import config from './config/env';
import App from './app';
import logger from './utils/logger';
import { Server } from 'http';

// Create app instance
const appInstance = new App();

// MUST be http.Server
const server: Server = appInstance.getServer();

// Start server
const startServer = async (): Promise<void> => {
    try {
        await appInstance.start();
    } catch (error) {
        logger.error('Failed to start server', error);
        process.exit(1);
    }
};

// Handle server errors
server.on('error', (error: NodeJS.ErrnoException) => {
    if (error.syscall !== 'listen') {
        throw error;
    }

    const bind =
        typeof config.port === 'string'
            ? `Pipe ${config.port}`
            : `Port ${config.port}`;

    switch (error.code) {
        case 'EACCES':
            logger.error(`${bind} requires elevated privileges`);
            process.exit(1);

        case 'EADDRINUSE':
            logger.error(`${bind} is already in use`);
            process.exit(1);

        default:
            throw error;
    }
});

// Graceful shutdown (PRODUCTION READY)
const shutdown = async (signal: string) => {
    logger.warn(`Received ${signal}. Shutting down gracefully...`);
    server.close(() => {
        logger.info('HTTP server closed');
        process.exit(0);
    });
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

process.on('uncaughtException', (error) => {
    console.error('🔥 Uncaught Exception:', error);
    process.exit(1);
});

process.on('unhandledRejection', (reason) => {
    console.error('🔥 Unhandled Rejection:', reason);
    process.exit(1);
});


// Start server except during tests
if (config.nodeEnv !== 'test') {
    startServer();
}

// Export for testing
export { appInstance as app, server };
