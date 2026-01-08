"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const logger_1 = __importDefault(require("../utils/logger"));
const env_1 = __importDefault(require("../config/env"));
const errorHandler = (err, req, res, next) => {
    const statusCode = err.status || err.code || 500;
    // Log error
    logger_1.default.error('Error:', {
        message: err.message,
        stack: env_1.default.isDevelopment ? err.stack : undefined,
        path: req.path,
        method: req.method,
        ip: req.ip,
        userId: req.user?._id,
    });
    // Mongoose validation error
    if (err.name === 'ValidationError' && err.errors) {
        const errors = Object.values(err.errors).map((e) => ({
            field: e.path,
            message: e.message,
        }));
        res.status(400).json({
            success: false,
            message: 'Validation Error',
            errors,
        });
        return;
    }
    // Mongoose duplicate key error
    if (err.code === 11000) {
        const field = Object.keys(err.keyPattern)[0];
        res.status(409).json({
            success: false,
            message: `Duplicate field value: ${field}. Please use another value`,
        });
        return;
    }
    // JWT errors
    if (err.name === 'JsonWebTokenError') {
        res.status(401).json({
            success: false,
            message: 'Invalid token. Please log in again',
        });
        return;
    }
    if (err.name === 'TokenExpiredError') {
        res.status(401).json({
            success: false,
            message: 'Token expired. Please log in again',
        });
        return;
    }
    // Default error response
    const response = {
        success: false,
        message: err.message || 'Internal Server Error',
    };
    if (env_1.default.isDevelopment) {
        response.stack = err.stack;
    }
    res.status(statusCode).json(response);
};
exports.default = errorHandler;
