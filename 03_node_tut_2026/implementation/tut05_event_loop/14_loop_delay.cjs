// Production metric: how late is the event loop? (p50 / p99 / max delay)
const { monitorEventLoopDelay } = require('node:perf_hooks');

const h = monitorEventLoopDelay({ resolution: 10 });
h.enable();

// Simulate a server: mostly light work, occasionally a 100ms blocking request.
let n = 0;
const work = setInterval(() => {
  n++;
  if (n % 10 === 0) { const end = Date.now() + 100; while (Date.now() < end) {} }
}, 20);

setTimeout(() => {
  clearInterval(work);
  h.disable();
  const ms = (ns) => (ns / 1e6).toFixed(1) + 'ms';
  console.log('loop delay p50 :', ms(h.percentile(50)));
  console.log('loop delay p99 :', ms(h.percentile(99)));
  console.log('loop delay max :', ms(h.max));
}, 1500);
