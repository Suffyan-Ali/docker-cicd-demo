const assert = require('node:assert/strict');

async function verify() {
  const base = 'http://127.0.0.1:' + (process.env.PORT || '3000');
  const get = path => fetch(base + path, { signal: AbortSignal.timeout(5000) });

  const health = await get('/health');
  assert.equal(health.status, 200);
  const data = await health.json();
  assert.equal(data.status, 'healthy');
  assert.ok(Number.isFinite(data.uptime) && data.uptime >= 0);

  const home = await get('/');
  assert.equal(home.status, 200);
  const body = await home.json();
  assert.equal(body.version, require('./package.json').version);
  assert.ok(Number.isFinite(Date.parse(body.timestamp)));

  const missing = await get('/does-not-exist');
  assert.equal(missing.status, 404);
  console.log('Health, version, timestamp and missing-route checks passed.');
}

verify().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
