import { Router, Request, Response } from 'express';
import mongoose from 'mongoose';
import database from '../config/database';
import logger from '../utils/logger';

const router = Router();

router.get('/', async (_req: Request, res: Response) => {
  try {
    let databaseStatus: 'UP' | 'DOWN' = 'DOWN';

    if (mongoose.connection.readyState === 1 && mongoose.connection.db) {
      const ping = await mongoose.connection.db.admin().ping();
      databaseStatus = ping.ok === 1 ? 'UP' : 'DOWN';
    }

    res.status(200).json({
      status: 'UP',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      database: databaseStatus,
      memory: process.memoryUsage(),
    });
  } catch (error) {
    logger.error('Health check failed', error);
    res.status(503).json({
      status: 'DOWN',
      timestamp: new Date().toISOString(),
      error: 'Service unavailable',
    });
  }
});


router.get('/detailed', async (_req: Request, res: Response) => {
  try {
    let dbPingStatus: 'UP' | 'DOWN' = 'UP';

    if (!mongoose.connection.db) {
      dbPingStatus = 'DOWN';
    } else {
      try {
        await mongoose.connection.db.admin().ping();
      } catch {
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
        connection: mongoose.connection.readyState === 1,
        readyState: mongoose.connection.readyState,
        host: mongoose.connection.host,
        name: mongoose.connection.name,
        models: Object.keys(mongoose.connection.models),
      },
      system: {
        arch: process.arch,
        cpus: require('os').cpus().length,
        totalMemory: require('os').totalmem(),
        freeMemory: require('os').freemem(),
        loadAverage: require('os').loadavg(),
      },
    });
  } catch (error: any) {
    logger.error('Detailed health check failed', error);
    res.status(500).json({
      status: 'ERROR',
      error: error.message,
    });
  }
});


export default router;