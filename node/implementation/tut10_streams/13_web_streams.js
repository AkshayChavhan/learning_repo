// Node streams ↔ Web Streams (what fetch() and browsers use).
import { Readable } from 'node:stream';

// Node → Web
// TextDecoderStream needs BYTES — Readable.from(['strings']) would emit strings and fail (ERR_INVALID_ARG_TYPE)
const nodeReadable = Readable.from(['Hello ', 'web ', 'streams ₹'].map((s) => Buffer.from(s)));
const webStream = Readable.toWeb(nodeReadable);
console.log('Node → Web:', webStream.constructor.name);

// Web transform chain: bytes → text, uppercase
const upper = new TransformStream({ transform(text, ctrl) { ctrl.enqueue(text.toUpperCase()); } });
const textStream = webStream.pipeThrough(new TextDecoderStream()).pipeThrough(upper);

// Web → Node
const back = Readable.fromWeb(textStream);
console.log('Web → Node:', (await back.toArray()).join(''));

// Built-in web compression stream
const gz = new Blob(['x'.repeat(10_000)]).stream().pipeThrough(new CompressionStream('gzip'));
console.log('CompressionStream gzip: 10000 bytes →', (await new Response(gz).arrayBuffer()).byteLength, 'bytes');
