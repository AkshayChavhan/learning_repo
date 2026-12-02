// Every CJS file is secretly wrapped in a function by Node:
// (function (exports, require, module, __filename, __dirname) { ...your code... })
console.log('arguments.length       =', arguments.length);          // 5 — we're inside a function!
console.log('this === module.exports =', this === module.exports);
console.log('wrapper source:', require('node:module').wrapper.join(' …your code… '));
