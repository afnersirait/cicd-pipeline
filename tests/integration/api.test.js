const axios = require('axios');

const BASE_URL = process.env.BASE_URL || 'http://localhost:8080';

describe('Integration Tests', () => {
  test('Health endpoint returns 200', async () => {
    const response = await axios.get(`${BASE_URL}/health/live`);
    expect(response.status).toBe(200);
    expect(response.data).toHaveProperty('status', 'ok');
  });

  test('API status endpoint returns operational', async () => {
    const response = await axios.get(`${BASE_URL}/api/status`);
    expect(response.status).toBe(200);
    expect(response.data).toHaveProperty('status', 'operational');
  });

  test('Echo endpoint works correctly', async () => {
    const testData = { message: 'integration test' };
    const response = await axios.post(`${BASE_URL}/api/echo`, testData);
    expect(response.status).toBe(200);
    expect(response.data.echo).toEqual(testData);
  });
});
