// Two classic bugs when callback-style and promise-style code meet.
import { readFile } from 'node:fs/promises';

// BUG 1: "Zalgo" — an API that is sometimes sync, sometimes async.
const cache = new Map();
function getConfig(key, cb) {
  if (cache.has(key)) return cb(cache.get(key));               // SYNC when cached
  setTimeout(() => { cache.set(key, 'v'); cb('v'); }, 10);     // ASYNC otherwise
}
for (const round of [1, 2]) {
  const log = [];
  getConfig('theme', () => log.push('callback'));
  log.push('after call');
  await new Promise((r) => setTimeout(r, 20));
  console.log(`zalgo round ${round}:`, log.join(' → '));      // order CHANGES between calls 😱
}
// Fix: always async → if cached: queueMicrotask(() => cb(cache.get(key)))

// BUG 2: calling a callback inside .then() — if the callback throws, .catch calls it AGAIN.
function loadUserCb(cb) {
  readFile(new URL('./data/user.json', import.meta.url), 'utf8')
    .then((data) => cb(null, JSON.parse(data)))
    .catch((err) => cb(err));                                  // also catches errors thrown BY cb!
}
let calls = 0;
await new Promise((done) => {
  loadUserCb((err, user) => {
    calls++;
    console.log(`callback call #${calls}:`, err ? `err = ${err.message}` : `user = ${user.name}`);
    if (calls === 1) throw new Error('bug inside MY callback');
    done();
  });
});
// Fix: .then((d) => cb(null, d), (err) => cb(err))  — or just use util.callbackify / async all the way
