// ⚠️ Named import from a CJS module whose names Node can't detect → SyntaxError
import { greet } from './legacy_object.cjs';
console.log(greet('ESM'));
