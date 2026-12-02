// A Buffer = a fixed-size chunk of raw BYTES (numbers 0–255). Files, sockets & crypto speak bytes.
const buf = Buffer.from('Hi Node');
console.log('buffer      →', buf);
console.log('as numbers  →', [...buf]);
console.log('back to str →', buf.toString());

// Characters ≠ bytes: UTF-8 uses 1–4 bytes per character
for (const s of ['A', 'é', '₹', '😀']) {
  const b = Buffer.from(s);
  console.log(`'${s}' → string length ${s.length}, bytes ${b.length}:`, b);
}
console.log("Buffer.byteLength('naïve ₹') =", Buffer.byteLength('naïve ₹'), "vs 'naïve ₹'.length =", 'naïve ₹'.length);
