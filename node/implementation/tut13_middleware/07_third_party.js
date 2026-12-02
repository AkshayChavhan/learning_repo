// The usual third-party middleware stack, each shown doing its job.
import express from 'express';
import morgan from 'morgan';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import compression from 'compression';
import { rateLimit } from 'express-rate-limit';
import { start } from './helpers.js';

const app = express();
app.use(morgan(':method :url :status :res[content-length]B - :response-time ms'));   // request logging
app.use(helmet());                                                  // security headers
app.use(cors({ origin: ['https://app.example.com'], credentials: true }));  // CORS (tut11 by hand)
app.use(compression());                                            // gzip responses > 1 KB
app.use(cookieParser());                                           // Cookie header → req.cookies
app.use('/api/login', rateLimit({ windowMs: 60_000, limit: 3, standardHeaders: 'draft-8', legacyHeaders: false }));

app.get('/api/me', (req, res) => res.json({ cookies: req.cookies }));
app.get('/api/big', (req, res) => res.json({ items: Array.from({ length: 500 }, (_, i) => ({ id: i, name: `item ${i}` })) }));
app.post('/api/login', (req, res) => res.json({ ok: true }));

const { url, close } = await start(app);

const me = await fetch(`${url}/api/me`, { headers: { Cookie: 'session=abc123; theme=dark', Origin: 'https://app.example.com' } });
console.log('\ncookie-parser →', await me.json());
console.log('cors          → Access-Control-Allow-Origin:', me.headers.get('access-control-allow-origin'));
console.log('helmet        →', ['content-security-policy', 'strict-transport-security', 'x-content-type-options', 'x-frame-options', 'referrer-policy']
  .map((h) => `${h}: ${(me.headers.get(h) ?? '').slice(0, 30)}`).join('\n                 '));
console.log('x-powered-by  →', me.headers.get('x-powered-by'), '(helmet removed it)');

const big = await fetch(`${url}/api/big`, { headers: { 'Accept-Encoding': 'gzip' } });
const raw = await big.arrayBuffer();
console.log(`compression   → content-encoding: ${big.headers.get('content-encoding')} (fetch auto-decompressed ${raw.byteLength} bytes)`);

for (let i = 1; i <= 4; i++) {
  const r = await fetch(`${url}/api/login`, { method: 'POST' });
  console.log(`rate limit #${i} → ${r.status} RateLimit: ${r.headers.get('ratelimit')}`);
}
await close();
