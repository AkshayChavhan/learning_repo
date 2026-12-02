// require() runs exactly where you call it (synchronously).
console.log('main: line 1');
require('./dep_cjs.cjs');
console.log('main: line 3');
