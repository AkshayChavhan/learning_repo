// Security with bytes: uninitialized memory & timing attacks.
import { timingSafeEqual, createHash } from 'node:crypto';

// 1. allocUnsafe skips zero-filling for speed. Its memory may hold old data → always overwrite fully.
const unsafe = Buffer.allocUnsafe(16);
unsafe.fill(0);                                  // or write every byte before reading/sending
console.log('1. allocUnsafe → always fill/overwrite before use:', unsafe);

// 2. Comparing secrets (tokens, HMACs) with === leaks timing info. Use timingSafeEqual.
function safeCompare(a, b) {
  const ha = createHash('sha256').update(a).digest();   // equal lengths required → hash first
  const hb = createHash('sha256').update(b).digest();
  return timingSafeEqual(ha, hb);
}
console.log('2. safeCompare(token, token) →', safeCompare('tok_abc', 'tok_abc'));
console.log('   safeCompare(token, guess) →', safeCompare('tok_abc', 'tok_abd'));
try { timingSafeEqual(Buffer.from('a'), Buffer.from('ab')); } catch (e) { console.log('   different lengths →', e.code); }

// 3. Never Buffer.from(userInput) without checking its type
const userInput = 1e6;                            // e.g. from JSON body
try { Buffer.from(userInput); } catch (e) { console.log('3. Buffer.from(number) →', e.code, '(old Node: allocated 1MB of memory!)'); }
