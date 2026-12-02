// ESM has NO __dirname / __filename. Use import.meta instead.
import path from 'node:path';
import { fileURLToPath } from 'node:url';

try {
  console.log(__dirname);
} catch (err) {
  console.log('__dirname     →', err.constructor.name + ':', err.message);
}

const short = (p) => p.replace(/.*\/node\//, '…/node/');
console.log('import.meta.url      →', import.meta.url.replace(/.*\/node\//, 'file://…/node/'));
console.log('import.meta.filename →', short(import.meta.filename));   // Node 20.11+
console.log('import.meta.dirname  →', short(import.meta.dirname));    // Node 20.11+

// Older way (pre-20.11), still common in codebases:
const oldFilename = fileURLToPath(import.meta.url);
const oldDirname = path.dirname(oldFilename);   // usually named __dirname
console.log('old-style __dirname  →', short(oldDirname));

// Typical use: build paths relative to THIS file, not to where `node` was run from
console.log('config path          →', short(path.join(import.meta.dirname, 'config.json')));
