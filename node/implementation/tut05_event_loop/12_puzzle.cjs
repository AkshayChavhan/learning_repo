// PUZZLE: predict the output before running! (wrapped in an I/O callback → deterministic)
require('node:fs').readFile(__filename, () => {
  console.log('1');
  setTimeout(() => console.log('2'), 0);
  setImmediate(() => console.log('3'));
  process.nextTick(() => console.log('4'));
  Promise.resolve().then(() => {
    console.log('5');
    process.nextTick(() => console.log('6'));
  });
  (async () => {
    console.log('7');
    await null;
    console.log('8');
  })();
  console.log('9');
});
