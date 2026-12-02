// ES Modules: import / export
import square, { add, multiply } from './math.js'; // extension REQUIRED in ESM
import os from 'node:os';                          // built-in module

console.log('add(2, 3)      =', add(2, 3));
console.log('multiply(4, 5) =', multiply(4, 5));
console.log('square(6)      =', square(6));
console.log('platform       =', os.platform());
console.log('secret?        =', typeof secret);
