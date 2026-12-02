// Inside an I/O callback (poll phase), schedule one of everything and watch the phases.
const fs = require('node:fs');

fs.readFile(__filename, () => {
  console.log('poll   : readFile callback');
  setTimeout(() => console.log('timers : setTimeout 0   (NEXT loop iteration)'), 0);
  setImmediate(() => console.log('check  : setImmediate  (same iteration, right after poll)'));
  process.nextTick(() => console.log('micro  : nextTick'));
  Promise.resolve().then(() => console.log('micro  : promise'));
});
