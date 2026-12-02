// Middleware = a function (req, res, next) that runs BETWEEN the request arriving and the response.
// It can: read/modify req & res, END the request (respond), or call next() to pass control on.
import express from 'express';
import { start, call } from './helpers.js';

const app = express();

app.use((req, res, next) => {                        // 1. runs for EVERY request
  console.log(`  [mw 1] ${req.method} ${req.url} arrived`);
  req.requestTime = new Date('2026-12-02T10:00:00Z');  // attach data for later layers
  next();                                            // → pass to the next layer
});

app.use((req, res, next) => {                        // 2. can END the request early
  if (req.query.blocked) return res.status(403).json({ error: 'blocked by middleware 2' });
  console.log('  [mw 2] allowed');
  next();
});

app.get('/hello', (req, res) => {                    // 3. the route handler is the last stop
  console.log('  [handler] responding');
  res.json({ hello: 'world', requestTime: req.requestTime });
});

const { url, close } = await start(app);
await call(url, 'GET', '/hello');
await call(url, 'GET', '/hello?blocked=1');
await close();
