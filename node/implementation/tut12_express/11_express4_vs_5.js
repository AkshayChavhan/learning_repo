// Real Express 4 vs Express 5 differences (both installed side by side).
import express5 from 'express';
import express4 from 'express4';
import { start } from './helpers.js';

process.on('unhandledRejection', (r) => console.log(`   ⚠️  unhandledRejection in the process: ${r.message}`));

for (const [label, express] of [['Express 4', express4], ['Express 5', express5]]) {
  const app = express();
  app.use(express.json());
  app.get('/async-error', async () => { await null; throw new Error('db down'); });   // async handler throws
  app.get('/query', (req, res) => res.json(req.query));
  app.post('/body', (req, res) => res.json({ body: req.body ?? 'undefined' }));
  app.use((err, req, res, next) => res.status(500).json({ handled: err.message }));

  const { url, close } = await start(app);
  console.log(`--- ${label}`);
  try {
    const r = await fetch(`${url}/async-error`, { signal: AbortSignal.timeout(500) });
    console.log('   async throw →', r.status, await r.text());
  } catch (e) { console.log('   async throw → request HUNG, client gave up:', e.name); }
  console.log('   ?user[name]=asha&tags=a,b →', await (await fetch(`${url}/query?user[name]=asha&tags=a,b`)).text());
  console.log('   POST with no body         →', await (await fetch(`${url}/body`, { method: 'POST' })).text());
  await close();
}
