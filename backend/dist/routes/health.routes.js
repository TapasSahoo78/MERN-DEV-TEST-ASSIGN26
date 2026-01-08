"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const mongoose_1 = __importDefault(require("mongoose"));
const logger_1 = __importDefault(require("../utils/logger"));
const router = (0, express_1.Router)();
router.get('/', async (_req, res) => {
    try {
        let databaseStatus = 'DOWN';
        if (mongoose_1.default.connection.readyState === 1 && mongoose_1.default.connection.db) {
            const ping = await mongoose_1.default.connection.db.admin().ping();
            databaseStatus = ping.ok === 1 ? 'UP' : 'DOWN';
        }
        res.status(200).json({
            status: 'UP',
            timestamp: new Date().toISOString(),
            uptime: process.uptime(),
            database: databaseStatus,
            memory: process.memoryUsage(),
        });
    }
    catch (error) {
        logger_1.default.error('Health check failed', error);
        res.status(503).json({
            status: 'DOWN',
            timestamp: new Date().toISOString(),
            error: 'Service unavailable',
        });
    }
});
router.get('/detailed', async (_req, res) => {
    try {
        let dbPingStatus = 'UP';
        if (!mongoose_1.default.connection.db) {
            dbPingStatus = 'DOWN';
        }
        else {
            try {
                await mongoose_1.default.connection.db.admin().ping();
            }
            catch {
                dbPingStatus = 'DOWN';
            }
        }
        res.status(200).json({
            application: {
                status: 'UP',
                nodeVersion: process.version,
                platform: process.platform,
                memory: process.memoryUsage(),
                uptime: process.uptime(),
                pid: process.pid,
            },
            database: {
                status: dbPingStatus,
                connection: mongoose_1.default.connection.readyState === 1,
                readyState: mongoose_1.default.connection.readyState,
                host: mongoose_1.default.connection.host,
                name: mongoose_1.default.connection.name,
                models: Object.keys(mongoose_1.default.connection.models),
            },
            system: {
                arch: process.arch,
                cpus: require('os').cpus().length,
                totalMemory: require('os').totalmem(),
                freeMemory: require('os').freemem(),
                loadAverage: require('os').loadavg(),
            },
        });
    }
    catch (error) {
        logger_1.default.error('Detailed health check failed', error);
        res.status(500).json({
            status: 'ERROR',
            error: error.message,
        });
    }
});
exports.default = router;
