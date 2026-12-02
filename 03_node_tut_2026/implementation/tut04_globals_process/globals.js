// Globals: available everywhere WITHOUT importing.
console.log('globalThis === global :', globalThis === global);
const names = ['process', 'Buffer', 'console', 'setTimeout', 'setImmediate', 'queueMicrotask',
  'fetch', 'URL', 'AbortController', 'structuredClone', 'crypto', 'performance', 'WebSocket'];
console.log('built-in globals      :', names.filter((n) => n in globalThis).join(', '));
console.log('window in Node?       :', typeof window);
console.log('require in ESM?       :', typeof require, '(CJS-only, from the module wrapper)');

globalThis.appVersion = '1.0';                    // ⚠️ creating your own global
console.log('my global             :', appVersion);
