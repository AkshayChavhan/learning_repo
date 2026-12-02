// tut02 — PHANTOM DEPENDENCY: 'ms' is NOT in our package.json,
// but this works because npm hoisted debug's dependency to the top of node_modules.
import ms from 'ms';

console.log("ms('2 days') =", ms('2 days'));
console.log('Works today… breaks the day `debug` drops or changes `ms`. ⚠️');
