// Recursive nextTick STARVES the event loop; recursive setImmediate does not.
const mode = process.argv[2] ?? 'nextTick';
const LIMIT = 100_000;
let count = 0;

setTimeout(() => console.log(`[${mode}] 0ms timer ran after ${count.toLocaleString()} callbacks`), 0);

function spin() {
  if (++count >= LIMIT) return;
  if (mode === 'nextTick') process.nextTick(spin);
  else setImmediate(spin);
}
spin();
