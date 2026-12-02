// Dynamic import(): load a module LATER, only IF needed. Returns a Promise.
console.log('1. app started — math not loaded yet');

const useMath = process.argv.includes('--math');
if (useMath) {
  const { add } = await import('../esm/math.js');   // top-level await (ESM only)
  console.log('2. lazily loaded math → add(2, 3) =', add(2, 3));
} else {
  console.log('2. skipped loading math (run with --math)');
}

// Path can be computed at runtime (impossible with static import)
const lang = 'en';
const messages = { en: './legacy.cjs' };
const mod = await import(messages[lang]);
console.log('3. computed path import →', mod.default.greet('dynamic'));
