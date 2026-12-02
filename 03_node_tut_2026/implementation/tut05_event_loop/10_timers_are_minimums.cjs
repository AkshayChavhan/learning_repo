// Timer delays are a MINIMUM, not a guarantee. setInterval drifts under load.
const start = Date.now();
let n = 0;
const id = setInterval(() => {
  n++;
  console.log(`interval #${n} at ${Date.now() - start}ms (ideal ${n * 100}ms)`);
  if (n === 2) { const end = Date.now() + 250; while (Date.now() < end) {} } // simulate slow work
  if (n === 4) clearInterval(id);
}, 100);

setTimeout(() => console.log('huge delay → fired immediately!'), 2 ** 31); // > 24.8 days overflows
