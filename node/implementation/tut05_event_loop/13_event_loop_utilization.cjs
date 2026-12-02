// ELU = fraction of time the loop is BUSY running JS vs IDLE waiting in poll (epoll/kqueue).
const { performance } = require('node:perf_hooks');

let last = performance.eventLoopUtilization();
function report(label) {
  const now = performance.eventLoopUtilization();
  const delta = performance.eventLoopUtilization(now, last);  // diff since last call
  last = now;
  console.log(`${label.padEnd(28)} ELU = ${(delta.utilization * 100).toFixed(1)}%`);
}

setTimeout(() => {
  report('500ms idle (waiting on timer)');
  const end = Date.now() + 500;
  while (Date.now() < end) {}                                  // 500ms of CPU work
  setImmediate(() => report('500ms busy (CPU loop)'));
}, 500);
