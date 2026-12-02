// The two objects: req (IncomingMessage = Readable) and res (ServerResponse = Writable).
import { startServer } from './helpers.js';

const { url, close } = await startServer((req, res) => {
  console.log('server saw →', {
    method: req.method,
    url: req.url,                                    // path + query, NOT the full URL
    httpVersion: req.httpVersion,
    userAgent: req.headers['user-agent'],            // header names are lowercased
    custom: req.headers['x-request-id'],
  });
  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('X-Powered-By', 'raw-node');
  res.end('Hello from raw Node ₹');                  // end() = send + finish (MUST be called)
});

const r = await fetch(`${url}/greet?lang=en`, { headers: { 'X-Request-Id': 'abc-123' } });
console.log('client got  →', r.status, r.statusText, '|', r.headers.get('content-type'), '|', await r.text());
console.log('content-length header →', r.headers.get('content-length'), '(bytes, not characters!)');
await close();
