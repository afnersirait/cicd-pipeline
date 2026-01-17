import { Router, Request, Response } from 'express';
import logger from '../utils/logger';

const router = Router();

router.get('/status', (req: Request, res: Response) => {
  res.json({
    status: 'operational',
    version: process.env.APP_VERSION || '1.0.0',
    environment: process.env.APP_ENV || 'production',
    timestamp: new Date().toISOString(),
  });
});

router.get('/info', (req: Request, res: Response) => {
  res.json({
    application: 'sample-app',
    version: process.env.APP_VERSION || '1.0.0',
    environment: process.env.APP_ENV || 'production',
    nodeVersion: process.version,
    platform: process.platform,
    arch: process.arch,
    memory: {
      total: process.memoryUsage().heapTotal,
      used: process.memoryUsage().heapUsed,
      external: process.memoryUsage().external,
    },
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

router.post('/echo', (req: Request, res: Response) => {
  logger.info('Echo endpoint called', { body: req.body });
  res.json({
    echo: req.body,
    timestamp: new Date().toISOString(),
  });
});

router.get('/error', (req: Request, res: Response) => {
  throw new Error('Test error endpoint');
});

export default router;
