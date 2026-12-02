// Under the hood: Buffer is a Uint8Array; small Buffer.from()/allocUnsafe() share one pre-allocated "pool".
// (Pool is 64 KB in Node 24; it was 8 KB in older versions.)
const b = Buffer.from('hi');
console.log('Buffer instanceof Uint8Array →', b instanceof Uint8Array);
console.log('Buffer.poolSize              →', Buffer.poolSize, 'bytes');

const secret = Buffer.from('password=hunter2');
const mine = Buffer.from('hello');
console.log('same pool ArrayBuffer?       →', mine.buffer === secret.buffer, `(byteOffsets ${secret.byteOffset} & ${mine.byteOffset})`);

// ⚠️ Using .buffer directly exposes the WHOLE pool — including other data
const leaked = Buffer.from(mine.buffer).toString('latin1');
console.log('mine.buffer contains secret? →', leaked.includes('hunter2'), '😱');

// ✅ Correct way to get just your bytes as an ArrayBuffer
const exact = mine.buffer.slice(mine.byteOffset, mine.byteOffset + mine.length);
console.log('exact ArrayBuffer length     →', exact.byteLength);

// Who uses the pool?
const pooled = (b) => b.buffer.byteLength === Buffer.poolSize;
console.log('allocUnsafe(100) pooled?     →', pooled(Buffer.allocUnsafe(100)));
console.log('allocUnsafe(40_000) pooled?  →', pooled(Buffer.allocUnsafe(40_000)), '(> poolSize / 2 → own memory)');
console.log('alloc(100) pooled?           →', pooled(Buffer.alloc(100)), '(alloc NEVER uses the pool)');
