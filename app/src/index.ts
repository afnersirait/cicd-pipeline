import express, { Application, Request, Response, NextFunction } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import { register, collectDefaultMetrics } from 'prom-client';
import logger from './utils/logger';
import { errorHandler } from './middleware/errorHandler';
import { requestLogger } from './middleware/requestLogger';
import healthRoutes from './routes/health';
import apiRoutes from './routes/api';

const app: Application = express();
const PORT = process.env.PORT || 8080;
const METRICS_PORT = process.env.METRICS_PORT || 9090;

collectDefaultMetrics({ prefix: 'sample_app_' });

app.use(helmet());
app.use(cors());
app.use(compression());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(requestLogger);

app.use('/health', healthRoutes);
app.use('/api', apiRoutes);

app.get('/', (req: Request, res: Response) => {
  res.json({
    message: 'Sample App - Enterprise CI/CD Pipeline',
    version: process.env.APP_VERSION || '1.0.0',
    environment: process.env.APP_ENV || 'production',
    timestamp: new Date().toISOString(),
  });
});

const metricsApp: Application = express();
metricsApp.get('/metrics', async (req: Request, res: Response) => {
  res.set('Content-Type', register.contentType);
  res.end(await register.metrics());
});

app.use(errorHandler);

const server = app.listen(PORT, () => {
  logger.info(`Application server listening on port ${PORT}`);
  logger.info(`Environment: ${process.env.APP_ENV || 'production'}`);
});

const metricsServer = metricsApp.listen(METRICS_PORT, () => {
  logger.info(`Metrics server listening on port ${METRICS_PORT}`);
});

const gracefulShutdown = (signal: string) => {
  logger.info(`${signal} received, shutting down gracefully`);
  
  server.close(() => {
    logger.info('Application server closed');
    
    metricsServer.close(() => {
      logger.info('Metrics server closed');
      process.exit(0);
    });
  });

  setTimeout(() => {
    logger.error('Forced shutdown after timeout');
    process.exit(1);
  }, 10000);
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

export default app;
