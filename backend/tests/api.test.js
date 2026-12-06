const test = require('node:test');
const assert = require('node:assert');
const app = require('../src/app');

test('Health endpoint returns 200 OK', async () => {
  const server = app.listen(0);
  const port = server.address().port;
  try {
    const res = await fetch(`http://127.0.0.1:${port}/api/health`);
    const data = await res.json();
    assert.strictEqual(res.status, 200);
    assert.strictEqual(data.success, true);
  } finally {
    server.close();
  }
});

test('Protected route rejects unauthenticated access with 401', async () => {
  const server = app.listen(0);
  const port = server.address().port;
  try {
    const res = await fetch(`http://127.0.0.1:${port}/api/auth/me`);
    assert.strictEqual(res.status, 401);
  } finally {
    server.close();
  }
});
