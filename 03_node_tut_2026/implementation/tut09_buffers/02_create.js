// Ways to create Buffers.
console.log('from(string)    →', Buffer.from('abc'));
console.log('from(array)     →', Buffer.from([72, 105, 33]), '=', Buffer.from([72, 105, 33]).toString());
console.log('from(hex)       →', Buffer.from('48692021', 'hex').toString());
console.log('alloc(5)        →', Buffer.alloc(5), '(zero-filled, safe)');
console.log('alloc(5, "a")   →', Buffer.alloc(5, 'a'));
console.log('allocUnsafe(5)  →', Buffer.allocUnsafe(5), '(NOT cleared — may contain old memory!)');
console.log('concat          →', Buffer.concat([Buffer.from('Hello, '), Buffer.from('world')]).toString());

const b = Buffer.alloc(4);
b[0] = 72; b[1] = 300; b[2] = -1;     // values wrap into 0–255
console.log('b[1]=300, b[2]=-1 →', [...b], '(300 % 256 = 44, -1 → 255)');
try { Buffer.from(42); } catch (e) { console.log('Buffer.from(42) →', e.code); }
