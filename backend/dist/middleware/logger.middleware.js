"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.activityLogger = void 0;
const logger_1 = __importDefault(require("../utils/logger"));
const requestLogger = (req, res, next) => {
    const start = Date.now();
    // Capture response finish
    res.on('finish', () => {
        const duration = Date.now() - start;
        const logLevel = res.statusCode >= 400 ? 'warn' : 'info';
        const logData = {
            method: req.method,
            url: req.url,
            status: res.statusCode,
            duration: `${duration}ms`,
            ip: req.ip,
            userAgent: req.get('user-agent'),
        };
        if (req.user) {
            logData.userId = req.user._id;
            logData.userRole = req.user.role;
        }
        logger_1.default[logLevel]('HTTP Request', logData);
    });
    next();
};
// Activity logger for specific actions
const activityLogger = (action) => {
    return (req, res, next) => {
        const originalSend = res.send;
        res.send = function (body) {
            // Log after response is sent
            if (res.statusCode < 400) {
                logger_1.default.info('User Activity', {
                    userId: req.user?._id,
                    action,
                    method: req.method,
                    url: req.url,
                    status: res.statusCode,
                    timestamp: new Date().toISOString(),
                });
            }
            return originalSend.call(this, body);
        };
        next();
    };
};
exports.activityLogger = activityLogger;
exports.default = requestLogger;
