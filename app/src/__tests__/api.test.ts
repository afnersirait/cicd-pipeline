import request from 'supertest';
import express from 'express';
import apiRoutes from '../routes/api';

const app = express();
app.use(express.json());
app.use('/api', apiRoutes);

describe('API Endpoints', () => {
  describe('GET /api/status', () => {
    it('should return operational status', async () => {
      const response = await request(app).get('/api/status');
      
      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('status', 'operational');
      expect(response.body).toHaveProperty('version');
      expect(response.body).toHaveProperty('environment');
      expect(response.body).toHaveProperty('timestamp');
    });
  });

  describe('GET /api/info', () => {
    it('should return application information', async () => {
      const response = await request(app).get('/api/info');
      
      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('application', 'sample-app');
      expect(response.body).toHaveProperty('version');
      expect(response.body).toHaveProperty('nodeVersion');
      expect(response.body).toHaveProperty('memory');
      expect(response.body).toHaveProperty('uptime');
    });
  });

  describe('POST /api/echo', () => {
    it('should echo back the request body', async () => {
      const testData = { message: 'test' };
      const response = await request(app)
        .post('/api/echo')
        .send(testData);
      
      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('echo');
      expect(response.body.echo).toEqual(testData);
      expect(response.body).toHaveProperty('timestamp');
    });
  });

  describe('GET /api/error', () => {
    it('should throw an error', async () => {
      const response = await request(app).get('/api/error');
      
      expect(response.status).toBe(500);
    });
  });
});
