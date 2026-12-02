import { test } from 'node:test';
import assert from 'node:assert/strict';
import { app } from '../app.js';

function invokeApp(method, url) {
  return new Promise((resolve, reject) => {
    const headers = {};
    let body = '';
    const req = {
      method,
      url,
      originalUrl: url,
      headers: { host: 'localhost' },
      socket: { remoteAddress: '127.0.0.1' },
      connection: { remoteAddress: '127.0.0.1' },
      on() { return this; },
      once() { return this; },
      removeListener() { return this; },
    };
    const res = {
      statusCode: 200,
      headersSent: false,
      setHeader(k, v) { headers[k.toLowerCase()] = String(v); },
      getHeader(k) { return headers[k.toLowerCase()]; },
      removeHeader(k) { delete headers[k.toLowerCase()]; },
      writeHead(code) { this.statusCode = code; return this; },
      write(chunk) { body += chunk; return true; },
      end(chunk) {
        if (chunk) body += chunk;
        this.headersSent = true;
        resolve({ status: this.statusCode, headers, body });
      },
    };
    app(req, res, (err) => {
      if (err) reject(err);
      else resolve({ status: 404, headers, body });
    });
  });
}

test('GET /ping and /api/ping return 200 without touching database', async () => {
  for (const path of ['/ping', '/api/ping']) {
    const res = await invokeApp('GET', path);
    assert.equal(res.status, 200);
    assert.equal(res.headers['cache-control'], 'no-store');
    const json = JSON.parse(res.body);
    assert.equal(json.ok, true);
    assert.equal(json.status, 'alive');
    assert.equal(typeof json.uptime, 'number');
  }
});
