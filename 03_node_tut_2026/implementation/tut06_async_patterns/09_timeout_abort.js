// Timeouts & cancellation with AbortController / AbortSignal.
import http from 'node:http';
import { setTimeout as sleep } from 'node:timers/promises';

// A local slow server (1s) so we don't depend on the internet
const server = http.createServer(async (req, res) => { await sleep(1000); res.end('slow ok'); });
await new Promise((r) => server.listen(0, r));
const url = `http://localhost:${server.address().port}`;

// 1. fetch with a timeout — one line
try {
  await fetch(url, { signal: AbortSignal.timeout(200) });
} catch (err) {
  console.log('1. fetch timeout     →', err.name);
}

// 2. Manual cancel (e.g. user clicked "cancel", request was replaced)
const controller = new AbortController();
setTimeout(() => controller.abort(new Error('user cancelled')), 100);
try {
  await sleep(5000, null, { signal: controller.signal });   // timers/promises supports signals
} catch (err) {
  console.log('2. manual abort      →', err.name, '|', err.cause?.message ?? err.message);
}

// 3. Combine: cancel on user action OR timeout, whichever first
const userCancel = new AbortController();
const signal = AbortSignal.any([userCancel.signal, AbortSignal.timeout(150)]);
try {
  await fetch(url, { signal });
} catch (err) {
  console.log('3. any(cancel, 150ms)→', err.name);
}

// 4. Make YOUR function cancellable: check/listen to the signal
async function processItems(items, { signal } = {}) {
  for (const item of items) {
    signal?.throwIfAborted();                 // stop between steps
    await sleep(50);
  }
  return 'all processed';
}
try {
  await processItems([1, 2, 3, 4, 5], { signal: AbortSignal.timeout(120) });
} catch (err) {
  console.log('4. own fn cancelled  →', err.name);
}

server.close();
