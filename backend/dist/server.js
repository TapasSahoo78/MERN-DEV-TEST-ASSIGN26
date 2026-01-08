"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.server = exports.app = void 0;
require("module-alias/register");
require("reflect-metadata");
const env_1 = __importDefault(require("./config/env"));
const app_1 = __importDefault(require("./app"));
const logger_1 = __importDefault(require("./utils/logger"));
// Create app instance
const appInstance = new app_1.default();
exports.app = appInstance;
// MUST be http.Server
const server = appInstance.getServer();
exports.server = server;
// Start server
const startServer = async () => {
    try {
        await appInstance.start();
    }
    catch (error) {
        logger_1.default.error('Failed to start server', error);
        process.exit(1);
    }
};
// Handle server errors
server.on('error', (error) => {
    if (error.syscall !== 'listen') {
        throw error;
    }
    const bind = typeof env_1.default.port === 'string'
        ? `Pipe ${env_1.default.port}`
        : `Port ${env_1.default.port}`;
    switch (error.code) {
        case 'EACCES':
            logger_1.default.error(`${bind} requires elevated privileges`);
            process.exit(1);
        case 'EADDRINUSE':
            logger_1.default.error(`${bind} is already in use`);
            process.exit(1);
        default:
            throw error;
    }
});
// Graceful shutdown (PRODUCTION READY)
const shutdown = async (signal) => {
    logger_1.default.warn(`Received ${signal}. Shutting down gracefully...`);
    server.close(() => {
        logger_1.default.info('HTTP server closed');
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
if (env_1.default.nodeEnv !== 'test') {
    startServer();
}
