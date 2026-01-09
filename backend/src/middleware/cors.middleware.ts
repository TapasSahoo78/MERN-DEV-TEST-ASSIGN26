import { Request, Response, NextFunction } from 'express';
import config from '../config/env';
import logger from '../utils/logger';

const allowedOrigins = [
    'http://localhost:3000',
    'http://localhost:3001',
    'http://127.0.0.1:3000',
    'http://127.0.0.1:3001',
    'https://yourdomain.com', // Your production domain
];

export const corsMiddleware = (req: Request, res: Response, next: NextFunction) => {
    const origin = req.headers.origin;

    // Check if origin is allowed
    if (origin && (allowedOrigins.includes(origin) || config.isDevelopment)) {
        res.setHeader('Access-Control-Allow-Origin', origin);
    }

    // Handle preflight requests
    if (req.method === 'OPTIONS') {
        res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH, OPTIONS');
        res.setHeader('Access-Control-Allow-Headers', [
            'Content-Type',
            'Authorization',
            'X-Requested-With',
            'Accept',
            'Origin',
            'Access-Control-Allow-Headers',
            'Access-Control-Request-Headers',
            'Access-Control-Request-Method',
            'X-Refresh-Token',
        ].join(', '));
        res.setHeader('Access-Control-Allow-Credentials', 'true');
        res.setHeader('Access-Control-Max-Age', '86400'); // 24 hours
        res.setHeader('Content-Length', '0');
        res.status(204).end();
        return;
    }

    // For regular requests
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Access-Control-Expose-Headers', [
        'Content-Range',
        'X-Content-Range',
        'Authorization',
        'X-Refresh-Token',
    ].join(', '));

    next();
};

export const corsWithOptions = (req: Request, res: Response, next: NextFunction) => {
    const origin = req.headers.origin;

    // Log CORS requests for debugging
    logger.debug('CORS Request:', {
        origin,
        method: req.method,
        url: req.url,
        headers: req.headers,
    });

    if (origin) {
        if (allowedOrigins.includes(origin) || config.isDevelopment) {
            res.header('Access-Control-Allow-Origin', origin);
            res.header('Access-Control-Allow-Credentials', 'true');

            if (req.method === 'OPTIONS') {
                res.header('Access-Control-Allow-Methods', 'GET, PUT, POST, DELETE, PATCH, OPTIONS');
                res.header(
                    'Access-Control-Allow-Headers',
                    'Origin, X-Requested-With, Content-Type, Accept, Authorization, X-Refresh-Token'
                );
                res.header('Access-Control-Max-Age', '86400');
                return res.status(200).json({});
            }
        } else {
            logger.warn(`CORS blocked request from origin: ${origin}`);
            return res.status(403).json({ message: 'CORS policy: Origin not allowed' });
        }
    }

    next();
};