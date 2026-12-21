
const test = require('node:test');
const assert = require('node:assert/strict');
const { createApp } = require('../server');
test('health endpoint returns healthy status', async (t) => {
  const { server, redis } = await createApp();

  await new Promise((resolve) => {
    server.listen(0, '127.0.0.1', resolve);
  });

  t.after(async () => {
    await new Promise((resolve, reject) => {
      server.close((err) => {
        if (err) reject(err);
        else resolve();
      });
    });

    await redis.quit();
  });

  const address = server.address();
  const response = await fetch(
    `http://127.0.0.1:${address.port}/health`
  );

  assert.equal(response.status, 200);

  const body = await response.json();

  assert.deepEqual(body, {
    status: 'healthy'
  });
});
test('API returns the expected HTTP response', async (t) => {
  const { server, redis } = await createApp();

  await new Promise((resolve) => {
    server.listen(0, '127.0.0.1', resolve);
  });

  t.after(async () => {
    await new Promise((resolve, reject) => {
      server.close((err) => {
        if (err) reject(err);
        else resolve();
      });
    });

    await redis.quit();
  });

  const address = server.address();
  const response = await fetch(`http://127.0.0.1:${address.port}`);

  assert.equal(response.status, 200);
  assert.match(
    response.headers.get('content-type'),
    /application\/json/
  );

  const body = await response.json();

  assert.deepEqual(body, {
    api: 'Running',
    redis: 'Hello from Redis!'
  });
});

