// Two middleware models: Express (linear) vs Koa (onion: `await next()` waits for everything downstream).

// --- Koa-style compose in 10 lines
function compose(middlewares) {
  return (ctx) => {
    const dispatch = (i) => {
      const fn = middlewares[i];
      if (!fn) return Promise.resolve();
      return Promise.resolve(fn(ctx, () => dispatch(i + 1)));   // next() returns a PROMISE of the rest
    };
    return dispatch(0);
  };
}

const log = [];
const onion = compose([
  async (ctx, next) => { log.push('A before'); const t = Date.now(); await next(); log.push(`A after (status ${ctx.status}, ${Date.now() - t >= 50 ? '≥50' : '<50'}ms)`); },
  async (ctx, next) => { log.push('  B before'); await next(); log.push('  B after'); },
  async (ctx) => { log.push('    handler'); await new Promise((r) => setTimeout(r, 50)); ctx.status = 200; },
]);
await onion({});
console.log('Koa onion:\n ', log.join('\n  '));

// --- Express: next() does NOT return a promise of downstream work
import express from 'express';
import { start } from './helpers.js';
const elog = [];
const app = express();
app.use(async (req, res, next) => {
  elog.push('A before');
  await next();                                        // ⚠️ does NOT wait for the async handler
  elog.push(`A after — statusCode so far: ${res.statusCode}, headersSent: ${res.headersSent}`);
});
app.get('/', async (req, res) => { elog.push('    handler starts'); await new Promise((r) => setTimeout(r, 50)); elog.push('    handler responds'); res.status(201).end(); });
const { url, close } = await start(app);
await fetch(url);
console.log('Express:\n ', elog.join('\n  '));
console.log('→ In Express, run "after" logic with res.on("finish") (03_custom_logger.js), not after next().');
await close();
