// ✅ Fix: default-import the CJS module, then destructure
import pkg from './legacy_object.cjs';
const { greet } = pkg;
console.log(greet('ESM'));
