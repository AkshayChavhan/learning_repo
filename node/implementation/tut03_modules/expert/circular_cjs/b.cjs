console.log('b: start');
const a = require('./a.cjs');                 // cycle! gets a's UNFINISHED exports
console.log('b: a so far →', a);              // lateA is missing
exports.fromB = 'B ready';
