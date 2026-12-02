// CJS exports a COPY of the value; ESM exports a LIVE BINDING.
import { createRequire } from 'node:module';
import { count, increment } from './counter.mjs';
const cjs = createRequire(import.meta.url)('./counter.cjs');

cjs.increment(); cjs.increment();
console.log('CJS count (copied at export time) =', cjs.count, '| real value =', cjs.getCount());

increment(); increment();
console.log('ESM count (live binding)          =', count);

try { count = 100; } catch (e) { console.log('assign to import →', e.constructor.name + ':', e.message); }
