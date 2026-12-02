// Interview classic: implement Promise.all (and promisify) yourself.
function promiseAll(iterable) {
  return new Promise((resolve, reject) => {
    const items = [...iterable];
    const results = new Array(items.length);
    let remaining = items.length;
    if (remaining === 0) return resolve(results);          // edge case: empty input
    items.forEach((item, i) => {
      Promise.resolve(item)                                // accepts plain values & thenables too
        .then((value) => {
          results[i] = value;                              // keep INPUT order, not finish order
          if (--remaining === 0) resolve(results);
        }, reject);                                        // first rejection wins (fail-fast)
    });
  });
}

function promisify(fn) {
  return (...args) => new Promise((resolve, reject) => {
    fn(...args, (err, value) => (err ? reject(err) : resolve(value)));
  });
}

const delay = (ms, v, fail) => new Promise((res, rej) => setTimeout(() => (fail ? rej(new Error(v)) : res(v)), ms));

console.log('order kept    →', await promiseAll([delay(30, 'slow'), delay(10, 'fast'), 42]));
console.log('empty input   →', await promiseAll([]));
await promiseAll([delay(30, 'a'), delay(10, 'b failed', true)]).catch((e) => console.log('fail-fast     →', e.message));

const add = (a, b, cb) => setTimeout(() => cb(null, a + b), 5);
console.log('my promisify  →', await promisify(add)(2, 3));
