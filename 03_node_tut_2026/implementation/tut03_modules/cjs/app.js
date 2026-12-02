// CommonJS: require() + module.exports
const { add, multiply } = require('./math');   // extension optional in CJS
const os = require('node:os');                 // built-in module

console.log('add(2, 3)      =', add(2, 3));
console.log('multiply(4, 5) =', multiply(4, 5));
console.log('platform       =', os.platform());
console.log('secret?        =', typeof secret); // not leaked from math.js
