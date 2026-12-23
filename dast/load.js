import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE = __ENV.BASE_URL || 'http://127.0.0.1:8080';
const JSON_HEADERS = { headers: { 'Content-Type': 'application/json' } };

export const options = {
  stages: [
    { duration: '30s', target: 10 },
    { duration: '1m', target: 20 },
    { duration: '30s', target: 0 },
  ],
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<2000'],
  },
};

export function setup() {
  const user = { email: `k6-${Date.now()}@test.local`, password: 'K6-test-only-123' };
  const res = http.post(`${BASE}/api/Users`,
    JSON.stringify({ ...user, passwordRepeat: user.password }), JSON_HEADERS);
  check(res, { 'compte créé (201)': (r) => r.status === 201 });
  return user;
}

export default function (user) {
  check(http.get(`${BASE}/`), { 'accueil 200': (r) => r.status === 200 });
  check(http.post(`${BASE}/rest/user/login`, JSON.stringify(user), JSON_HEADERS),
    { 'login 200': (r) => r.status === 200 });
  check(http.get(`${BASE}/rest/products/search?q=apple`),
    { 'recherche 200': (r) => r.status === 200 });
  sleep(1);
}
