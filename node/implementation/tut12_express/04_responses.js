// Ways to respond. Exactly ONE response per request.
import express from 'express';
import { start } from './helpers.js';

const app = express();
app.get('/json', (req, res) => res.json({ ok: true }));
app.get('/text', (req, res) => res.send('plain text'));
app.get('/html', (req, res) => res.send('<h1>HTML</h1>'));
app.get('/status', (req, res) => res.status(418).json({ error: "I'm a teapot" }));
app.get('/empty', (req, res) => res.sendStatus(204));
app.get('/redirect', (req, res) => res.redirect(301, '/json'));
app.get('/headers', (req, res) => res.set('X-Version', '1.0').type('text/csv').send('a,b\n1,2'));
app.get('/cookie', (req, res) => res.cookie('theme', 'dark', { httpOnly: true, sameSite: 'lax' }).send('cookie set'));
app.get('/download', (req, res) => res.attachment('report.csv').send('id,total\n1,100'));
app.get('/twice', (req, res) => {
  res.send('first');
  try { res.send('second'); } catch (err) { console.log('  [server] responding twice →', err.code); }
});

const { url, close } = await start(app);
for (const p of ['/json', '/text', '/html', '/status', '/empty', '/redirect', '/headers', '/cookie', '/download', '/twice']) {
  const r = await fetch(url + p, { redirect: 'manual' });
  const h = r.headers;
  const extra = h.get('location') ?? h.get('set-cookie') ?? h.get('content-disposition') ?? h.get('x-version') ?? '';
  console.log(`${p.padEnd(10)} → ${r.status} ${(h.get('content-type') ?? '').padEnd(32)} ${(await r.text()).padEnd(18)} ${extra}`);
}
await close();
