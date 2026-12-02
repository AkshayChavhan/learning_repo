// Same job, three API styles. Pick based on WHERE the code runs.
import fs from 'node:fs';                        // sync + callback
import { readFile } from 'node:fs/promises';    // promise

const file = new URL('./package.json', import.meta.url);

const a = fs.readFileSync(file, 'utf8');                       // 1. SYNC: blocks the event loop
console.log('sync     →', a.trim());

fs.readFile(file, 'utf8', (err, b) => console.log('callback →', b.trim()));   // 2. CALLBACK

const c = await readFile(file, 'utf8');                       // 3. PROMISE ✅
console.log('promise  →', c.trim());
