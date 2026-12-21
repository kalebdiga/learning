
const http = require('node:http');
const { createClient } = require('redis');

async function createApp() {
  const redis = createClient({
    url: process.env.REDIS_URL || 'redis://redis:6379'
  });

  redis.on('error', (err) => {
    console.error('Redis error:', err);
  });

  await redis.connect();

  await redis.set('message', 'Hello from Redis!');

  const message = await redis.get('message');

  const server = http.createServer((req, res) => {
    res.setHeader('Content-Type', 'application/json');

  if (req.url === '/health') {
    res.writeHead(200, {
      'Content-Type': 'application/json'
    });

    return res.end(JSON.stringify({
      status: 'healthy'
    }));
  }
    res.end(JSON.stringify({
      api: 'Running',
      redis: message
    }));
  });

  return { server, redis };
}

async function start() {
  const { server, redis } = await createApp();

  server.listen(3000, '0.0.0.0', () => {
    console.log('API listening on port 3000');
  });
}

if (require.main === module) {
  start().catch((err) => {
    console.error('Application startup failed:', err);
    process.exit(1);
  });
}

module.exports = { createApp };

