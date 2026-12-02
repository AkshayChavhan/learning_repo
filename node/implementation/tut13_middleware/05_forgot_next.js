// The #1 middleware bug: neither calling next() nor responding → the request HANGS.
import express from 'express';
import { start } from './helpers.js';

const app = express();
app.use((req, res, next) => {
  req.checked = true;
  // forgot next() !
});
app.get('/', (req, res) => res.send('never reached'));

const { url, close } = await start(app);
try {
  await fetch(url, { signal: AbortSignal.timeout(500) });
} catch (err) {
  console.log('request hung → client gave up:', err.name);
}
await close();
