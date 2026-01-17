const { test, expect } = require('@playwright/test');

const BASE_URL = process.env.BASE_URL || 'http://localhost:8080';

test.describe('Smoke Tests', () => {
  test('Application is accessible', async ({ page }) => {
    await page.goto(BASE_URL);
    await expect(page).toHaveTitle(/Sample App/i);
  });

  test('Health check endpoint is working', async ({ request }) => {
    const response = await request.get(`${BASE_URL}/health/live`);
    expect(response.ok()).toBeTruthy();
    const data = await response.json();
    expect(data.status).toBe('ok');
  });

  test('API endpoints are responsive', async ({ request }) => {
    const response = await request.get(`${BASE_URL}/api/status`);
    expect(response.ok()).toBeTruthy();
    const data = await response.json();
    expect(data.status).toBe('operational');
  });
});
