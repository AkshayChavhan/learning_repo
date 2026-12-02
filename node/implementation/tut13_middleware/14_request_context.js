// Request context with AsyncLocalStorage: every log line knows its request id — without passing it around.
import express from 'express';
import { AsyncLocalStorage } from 'node:async_hooks';
import { randomUUID } from 'node:crypto';
import { start } from './helpers.js';

const context = new AsyncLocalStorage();

// A logger that works ANYWHERE (services, repositories) — no req needed
const log = (msg) => console.log(`[${context.getStore()?.requestId ?? 'no-request'}] ${msg}`);

function requestContext(req, res, next) {
  const requestId = req.get('x-request-id') ?? randomUUID().slice(0, 8);   // reuse the caller's id if given
  res.set('X-Request-Id', requestId);                                     // send it back (support tickets!)
  context.run({ requestId, user: null }, next);                           // everything after runs "inside" it
}

// A deep service function: no req parameter, still logs the right id
async function loadOrders() {
  log('service: querying DB…');
  await new Promise((r) => setTimeout(r, Math.random() * 40));
  log('service: got 3 orders');
  return [1, 2, 3];
}

const app = express();
app.use(requestContext);
app.get('/orders', async (req, res) => { log(`GET /orders`); res.json(await loadOrders()); });

const { url, close } = await start(app);
const [a, b] = await Promise.all([
  fetch(`${url}/orders`, { headers: { 'X-Request-Id': 'req-AAA' } }),
  fetch(`${url}/orders`, { headers: { 'X-Request-Id': 'req-BBB' } }),
]);
console.log('response headers →', a.headers.get('x-request-id'), b.headers.get('x-request-id'));
log('outside any request');
await close();
