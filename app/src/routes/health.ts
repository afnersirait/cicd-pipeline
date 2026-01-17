import { Router, Request, Response } from 'express';

const router = Router();

let isReady = true;
let startupComplete = false;

setTimeout(() => {
  startupComplete = true;
}, 5000);

router.get('/live', (req: Request, res: Response) => {
  res.status(200).json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

router.get('/ready', (req: Request, res: Response) => {
  if (isReady) {
    res.status(200).json({
      status: 'ready',
      timestamp: new Date().toISOString(),
    });
  } else {
    res.status(503).json({
      status: 'not ready',
      timestamp: new Date().toISOString(),
    });
  }
});

router.get('/startup', (req: Request, res: Response) => {
  if (startupComplete) {
    res.status(200).json({
      status: 'started',
      timestamp: new Date().toISOString(),
    });
  } else {
    res.status(503).json({
      status: 'starting',
      timestamp: new Date().toISOString(),
    });
  }
});

export default router;
