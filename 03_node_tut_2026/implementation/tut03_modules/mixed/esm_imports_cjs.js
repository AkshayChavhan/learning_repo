// ✅ ESM → CJS: always works. Default import = module.exports.
import legacy from './legacy.cjs';
import { greet } from './legacy.cjs';      // named import works too (Node detects the names)

console.log('default import →', legacy);
console.log('named import   →', greet('ESM'));
