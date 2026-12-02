// ⚠️ subarray() (and the deprecated slice()) does NOT copy — it's a VIEW on the same memory.
const original = Buffer.from('hello');
const view = original.subarray(0, 2);
view[0] = 0x4a;                                   // 'J'
console.log('original after changing view →', original.toString(), '😱');

const copy = Buffer.from(original.subarray(0, 2)); // real copy
copy[0] = 0x59;                                    // 'Y'
console.log('original after changing copy →', original.toString(), '✅', '| copy →', copy.toString());

// Memory gotcha: keeping a tiny view alive keeps the WHOLE big buffer alive
const big = Buffer.alloc(50 * 1024 * 1024);
const header = big.subarray(0, 10);
console.log('tiny view length', header.length, '— but it pins', header.buffer.byteLength / 1024 / 1024, 'MB');
