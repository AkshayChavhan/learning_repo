// Error-handling middleware: EXACTLY 4 args (err, req, res, next). Must be registered LAST.
import express from 'express';
import { start, call } from './helpers.js';

class AppError extends Error {
  constructor(status, message, code) { super(message); this.status = status; this.code = code; }
}

const app = express();
app.use(express.json());

app.get('/sync-throw', () => { throw new AppError(400, 'Bad thing (sync)', 'BAD_INPUT'); });
app.get('/next-err', (req, res, next) => next(new AppError(404, 'Not here', 'NOT_FOUND')));
app.get('/async-throw', async () => { await null; throw new Error('DB exploded'); });   // Express 5: forwarded automatically
app.get('/callback', (req, res, next) => {
  setTimeout(() => {
    try { JSON.parse('{bad'); } catch (err) { next(err); }    // callbacks/timers: YOU must call next(err)
  }, 5);
});
app.get('/half-sent', (req, res) => { res.write('partial…'); throw new Error('failed mid-stream'); });

app.use((req, res) => res.status(404).json({ error: { code: 'ROUTE_NOT_FOUND', message: `${req.method} ${req.path}` } }));

// Error handler 1: log (then pass on)
app.use((err, req, res, next) => {
  console.log(`  [log] ${req.method} ${req.path} → ${err.status ?? 500}: ${err.message}`);
  next(err);
});

// Error handler 2: respond
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);                    // too late to send JSON → let Express close the connection
  if (err.type === 'entity.parse.failed') {                 // thrown by express.json() for bad JSON
    return res.status(400).json({ error: { code: 'MALFORMED_JSON', message: 'Malformed JSON body' } });
  }
  const status = err.status ?? 500;
  res.status(status).json({
    error: {
      code: err.code ?? 'INTERNAL',
      message: status === 500 ? 'Internal Server Error' : err.message,   // never leak internals
    },
  });
});

const { url, close } = await start(app);
for (const p of ['/sync-throw', '/next-err', '/async-throw', '/callback', '/nope']) await call(url, 'GET', p);
const bad = await fetch(`${url}/anything`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{not json' });
console.log('POST   invalid JSON body            →', bad.status, await bad.text());
try { await (await fetch(`${url}/half-sent`)).text(); } catch (e) { console.log('GET    /half-sent                   → connection closed:', e.cause?.code ?? e.message); }
await close();
