console.log('a: start');
exports.fromA = 'A ready';
const b = require('./b.cjs');                 // b starts loading BEFORE a finishes
console.log('a: b says →', b.fromB);
exports.lateA = 'set after requiring b';
