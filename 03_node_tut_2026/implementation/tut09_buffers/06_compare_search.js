// Comparing, searching, filling.
const a = Buffer.from('abc');
const b = Buffer.from('abd');
console.log('a === b        →', a === Buffer.from('abc'), '(different objects!)');
console.log('a.equals(abc)  →', a.equals(Buffer.from('abc')));
console.log('compare(a, b)  →', Buffer.compare(a, b), '(sort order: -1, 0, 1)');
const log = Buffer.from('GET /index.html HTTP/1.1\r\nHost: x\r\n\r\nbody');
console.log('indexOf(\\r\\n\\r\\n) →', log.indexOf('\r\n\r\n'), '→ headers end here');
console.log('includes(Host) →', log.includes('Host'));
console.log('fill           →', Buffer.alloc(6).fill('ab'));
console.log('JSON           →', JSON.stringify(Buffer.from('hi')));
