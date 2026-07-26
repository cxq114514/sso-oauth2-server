const { test, before, after } = require('node:test');
const assert = require('node:assert');

process.env.JWT_SECRET = process.env.JWT_SECRET || 'test_jwt_secret';

// These tests exercise routing, static pages, and auth guards.
// They do not require a MongoDB instance.
const app = require('../server.js');

let server;
let base;

before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  base = `http://localhost:${server.address().port}`;
});

after(() => {
  server.close();
});

test('serves the homepage', async () => {
  const res = await fetch(`${base}/`);
  assert.strictEqual(res.status, 200);
  assert.match(await res.text(), /SSO OAuth 2\.0/);
});

test('serves login, register, dashboard and authorize pages', async () => {
  for (const page of ['/login', '/register', '/dashboard', '/authorize']) {
    const res = await fetch(`${base}${page}`);
    assert.strictEqual(res.status, 200, `${page} should return 200`);
  }
});

test('health endpoint reports ok', async () => {
  const res = await fetch(`${base}/health`);
  assert.strictEqual(res.status, 200);
  const body = await res.json();
  assert.strictEqual(body.status, 'ok');
});

test('unknown routes return a JSON 404', async () => {
  const res = await fetch(`${base}/does-not-exist`);
  assert.strictEqual(res.status, 404);
  const body = await res.json();
  assert.strictEqual(body.success, false);
});

test('protected endpoints reject requests without a token', async () => {
  const res = await fetch(`${base}/api/auth/me`);
  assert.strictEqual(res.status, 401);
  const body = await res.json();
  assert.strictEqual(body.success, false);
});

test('protected endpoints reject invalid tokens', async () => {
  const res = await fetch(`${base}/api/auth/me`, {
    headers: { Authorization: 'Bearer not-a-real-token' }
  });
  assert.strictEqual(res.status, 401);
});

test('register validates required fields without touching the database', async () => {
  const res = await fetch(`${base}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'no-username@example.com' })
  });
  assert.strictEqual(res.status, 400);
});

test('oauth callback requires a code', async () => {
  const res = await fetch(`${base}/callback`);
  assert.strictEqual(res.status, 400);
  const body = await res.json();
  assert.match(body.message, /authorization code/i);
});
