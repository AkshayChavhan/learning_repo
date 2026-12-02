console.log('  [counter.cjs evaluated]');
let count = 0;
module.exports = { count, increment: () => ++count, getCount: () => count };
