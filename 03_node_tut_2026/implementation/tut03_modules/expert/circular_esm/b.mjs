import { helloA, valueA } from './a.mjs';
console.log('b: start');
console.log('b: helloA() →', helloA());                         // works: function declarations are hoisted
try { console.log(valueA); } catch (e) { console.log('b: valueA  →', e.constructor.name + ':', e.message); }
export const fromB = 'B ready';
