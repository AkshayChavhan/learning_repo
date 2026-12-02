// A real custom middleware: request logger with duration & status (like morgan).
import express from 'express';
import { start } from './helpers.js';

function requestLogger(req, res, next) {
  const startNs = process.hrtime.bigint();
  res.on('finish', () => {                           // response fully sent → now we KNOW the status
    const ms = Number(process.hrtime.bigint() - startNs) / 1e6;
    console.log(`  ${req.method} ${req.originalUrl} → ${res.statusCode} (${ms.toFixed(1)}ms)`);
  });
  next();                                            // don't forget!
}

const app = express();
app.use(requestLogger);
app.get('/fast', (req, res) => res.json({ ok: true }));
app.get('/slow', async (req, res) => { await new Promise((r) => setTimeout(r, 120)); res.json({ ok: true }); });

const { url, close } = await start(app);
for (const p of ['/fast', '/slow', '/missing']) await fetch(url + p).then((r) => r.text());
await close();
