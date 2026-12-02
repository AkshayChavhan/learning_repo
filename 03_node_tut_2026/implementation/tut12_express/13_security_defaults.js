// Defaults worth knowing (and changing) before production.
import express from 'express';
import { start, call } from './helpers.js';

const app = express();
app.use(express.json());                                        // default body limit = 100kb
app.get('/greet', (req, res) => res.json({ hello: req.query.name.toUpperCase() }));
app.post('/echo', (req, res) => res.json({ bytes: JSON.stringify(req.body).length }));
app.use((err, req, res, next) => res.status(err.status ?? 500).json({ error: err.type ?? err.message }));

const { url, close } = await start(app);
const r = await fetch(`${url}/greet?name=asha`);
console.log('1. X-Powered-By header →', r.headers.get('x-powered-by'), '(advertises your stack → app.disable("x-powered-by") or helmet)');
console.log('   ETag header         →', r.headers.get('etag'), '(on by default)');
await call(url, 'GET', '/greet?name=asha&name=ravi');           // array → .toUpperCase is not a function
await call(url, 'POST', '/echo', { data: 'x'.repeat(200_000) }); // > 100kb
await close();
