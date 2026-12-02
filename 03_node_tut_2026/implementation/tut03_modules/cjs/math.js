// CommonJS module — everything here is PRIVATE unless exported.
const secret = 'only visible inside math.js';

function add(a, b) { return a + b; }
function multiply(a, b) { return a * b; }

module.exports = { add, multiply }; // what other files get from require()
