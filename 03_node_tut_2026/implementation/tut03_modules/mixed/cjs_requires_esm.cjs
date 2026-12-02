// CJS → ESM: require(esm) works in Node 22.12+/20.19+ (sync ESM only).
const modern = require('./modern.mjs');
console.log('require(esm)   →', modern);              // a namespace object
console.log('default export →', modern.default());     // default lives under .default
console.log('named export   →', modern.sum(2, 3));

try {
  require('./tla.mjs');                                // has top-level await
} catch (err) {
  console.log('require(tla)   →', err.code);
}

// ✅ Dynamic import() works in CJS for ANY ESM, including top-level await
import('./tla.mjs').then((mod) => console.log('import(tla)    →', mod.default));
