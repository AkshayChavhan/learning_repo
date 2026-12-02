// Web-standard binary types in Node: Uint8Array, Blob, File, and conversions.
const buf = Buffer.from('Hello Blob ✓');

const u8 = new Uint8Array(buf);                     // Buffer → plain Uint8Array (copy)
const back = Buffer.from(u8.buffer, u8.byteOffset, u8.byteLength); // Uint8Array → Buffer (no copy)
console.log('Uint8Array ↔ Buffer →', back.toString());

const blob = new Blob([buf], { type: 'text/plain' });
console.log('Blob   →', blob.size, 'bytes,', blob.type, '|', await blob.text());

const file = new File(['col1,col2\n1,2'], 'data.csv', { type: 'text/csv' });
console.log('File   →', file.name, file.size, 'bytes');

// fetch() gives you web types; convert to Buffer when using Node APIs
const ab = await new Response('from a Response').arrayBuffer();
console.log('ArrayBuffer → Buffer:', Buffer.from(ab).toString());
