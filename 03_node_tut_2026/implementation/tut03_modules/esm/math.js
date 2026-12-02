// ES Module — everything here is PRIVATE unless exported.
const secret = 'only visible inside math.js';

export function add(a, b) { return a + b; }        // named export
export const multiply = (a, b) => a * b;           // named export

export default function square(n) { return n * n; } // default export (max ONE per file)
