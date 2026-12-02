// AsyncLocalStorage: "thread-local" context that follows async work across awaits & timers.
const { AsyncLocalStorage } = require('node:async_hooks');
const als = new AsyncLocalStorage();

const log = (msg) => console.log(`[req ${als.getStore()?.id ?? '-'}] ${msg}`);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function handleRequest(id, dbMs) {
  return als.run({ id }, async () => {          // everything inside "remembers" id
    log('start');
    await sleep(dbMs);                          // other requests run meanwhile
    log(`db query done (${dbMs}ms)`);
    setImmediate(() => log('even inside setImmediate'));
  });
}

handleRequest('A', 30);
handleRequest('B', 10);                         // interleaves with A, logs stay correct
