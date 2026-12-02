import { fromB } from './b.mjs';
console.log('a: b says →', fromB);
export function helloA() { return 'hello from a (function, hoisted)'; }
export const valueA = 'A value (const, NOT hoisted)';
