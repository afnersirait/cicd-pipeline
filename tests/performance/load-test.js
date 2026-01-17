import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate } from 'k6/metrics';

const errorRate = new Rate('errors');

export const options = {
  stages: [
    { duration: '30s', target: 10 },
    { duration: '1m', target: 50 },
    { duration: '30s', target: 100 },
    { duration: '1m', target: 100 },
    { duration: '30s', target: 0 },
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'],
    errors: ['rate<0.1'],
  },
};

const BASE_URL = __ENV.BASE_URL || 'http://localhost:8080';

export default function () {
  const responses = http.batch([
    ['GET', `${BASE_URL}/health/live`],
    ['GET', `${BASE_URL}/api/status`],
    ['GET', `${BASE_URL}/api/info`],
  ]);

  responses.forEach((res) => {
    const result = check(res, {
      'status is 200': (r) => r.status === 200,
      'response time < 500ms': (r) => r.timings.duration < 500,
    });
    errorRate.add(!result);
  });

  sleep(1);
}

export function handleSummary(data) {
  return {
    'summary.json': JSON.stringify(data),
    stdout: textSummary(data, { indent: ' ', enableColors: true }),
  };
}

function textSummary(data, options) {
  return `
    ========== Performance Test Summary ==========
    
    Total Requests: ${data.metrics.http_reqs.values.count}
    Failed Requests: ${data.metrics.http_req_failed.values.passes}
    
    Response Times:
      - Average: ${data.metrics.http_req_duration.values.avg.toFixed(2)}ms
      - Min: ${data.metrics.http_req_duration.values.min.toFixed(2)}ms
      - Max: ${data.metrics.http_req_duration.values.max.toFixed(2)}ms
      - P95: ${data.metrics.http_req_duration.values['p(95)'].toFixed(2)}ms
      - P99: ${data.metrics.http_req_duration.values['p(99)'].toFixed(2)}ms
    
    Error Rate: ${(data.metrics.errors.values.rate * 100).toFixed(2)}%
    
    ==============================================
  `;
}
