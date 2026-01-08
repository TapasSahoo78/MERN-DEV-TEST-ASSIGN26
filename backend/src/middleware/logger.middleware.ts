import { Request, Response, NextFunction } from 'express';
import logger from '../utils/logger';

interface RequestWithUser extends Request {
  user?: any;
}

const requestLogger = (req: RequestWithUser, res: Response, next: NextFunction): void => {
  const start = Date.now();
  
  // Capture response finish
  res.on('finish', () => {
    const duration = Date.now() - start;
    const logLevel = res.statusCode >= 400 ? 'warn' : 'info';
    
    const logData: any = {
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

    logger[logLevel]('HTTP Request', logData);
  });

  next();
};

// Activity logger for specific actions
export const activityLogger = (action: string) => {
  return (req: RequestWithUser, res: Response, next: NextFunction) => {
    const originalSend = res.send;
    
    res.send = function (body: any) {
      // Log after response is sent
      if (res.statusCode < 400) {
        logger.info('User Activity', {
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

export default requestLogger;