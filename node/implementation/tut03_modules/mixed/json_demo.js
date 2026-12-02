// Three ways to load JSON in ESM
import config from './config.json' with { type: 'json' };   // 1. import attributes
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';

console.log('1. import with { type: "json" } →', config);

const raw = await readFile(new URL('./config.json', import.meta.url), 'utf8'); // 2. read + parse
console.log('2. readFile + JSON.parse         →', JSON.parse(raw).appName);

const require = createRequire(import.meta.url);                // 3. borrow CJS require
console.log('3. createRequire                 →', require('./config.json').port);
