import request from 'supertest';
import express from 'express';
import healthRoutes from '../routes/health';

const app = express();
app.use('/health', healthRoutes);

describe('Health Endpoints', () => {
  describe('GET /health/live', () => {
    it('should return 200 and status ok', async () => {
      const response = await request(app).get('/health/live');
      
      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('status', 'ok');
      expect(response.body).toHaveProperty('timestamp');
      expect(response.body).toHaveProperty('uptime');
    });
  });

  describe('GET /health/ready', () => {
    it('should return 200 when ready', async () => {
      const response = await request(app).get('/health/ready');
      
      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('status', 'ready');
      expect(response.body).toHaveProperty('timestamp');
    });
  });

  describe('GET /health/startup', () => {
    it('should return startup status', async () => {
      const response = await request(app).get('/health/startup');
      
      expect([200, 503]).toContain(response.status);
      expect(response.body).toHaveProperty('status');
      expect(response.body).toHaveProperty('timestamp');
    });
  });
});
