// ⚠️ Data arrives in CHUNKS. A multi-byte character can be split across two chunks.
import { StringDecoder } from 'node:string_decoder';

const bytes = Buffer.from('price: ₹500');          // ₹ = 3 bytes (e2 82 b9)
const chunk1 = bytes.subarray(0, 8);                // cuts ₹ in half
const chunk2 = bytes.subarray(8);

console.log('❌ toString per chunk →', chunk1.toString() + chunk2.toString());

console.log('✅ concat then decode →', Buffer.concat([chunk1, chunk2]).toString());

const decoder = new StringDecoder('utf8');          // ✅ remembers incomplete bytes between chunks
console.log('✅ StringDecoder      →', decoder.write(chunk1) + decoder.write(chunk2) + decoder.end());

const td = new TextDecoder();                       // ✅ web-standard version
console.log('✅ TextDecoder stream →', td.decode(chunk1, { stream: true }) + td.decode(chunk2));
