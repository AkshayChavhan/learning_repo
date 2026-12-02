// require() caches: a module's code runs ONCE; later requires get the SAME object.
const a = require('./counter.cjs');
const b = require('./counter.cjs');
console.log('a === b ?', a === b);

const key = require.resolve('./counter.cjs');
console.log('cached? ', key in require.cache);
delete require.cache[key];                // force a reload (rarely a good idea)
const c = require('./counter.cjs');
console.log('a === c ?', a === c);
