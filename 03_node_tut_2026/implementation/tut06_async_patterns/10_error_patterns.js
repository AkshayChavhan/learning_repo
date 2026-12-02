// Error-handling patterns for async code.
import { failAfter, okAfter } from './fake_api.js';

// 1. ❌ Missing await inside try → the catch NEVER sees the error
async function broken() {
  try {
    return failAfter(10, 'boom');            // no await!
  } catch {
    return 'caught inside';                  // never reached
  }
}
async function fixed() {
  try {
    return await failAfter(10, 'boom');      // ✅ return await
  } catch {
    return 'caught inside ✅';
  }
}
await broken().catch((e) => console.log('1. broken → escaped to caller:', e.message));
console.log('1. fixed  →', await fixed());

// 2. Fallback value inline with .catch
const config = await failAfter(10, 'no config').catch(() => ({ theme: 'light' }));
console.log('2. fallback →', config);

// 3. Wrap errors with context using { cause }
async function loadUser(id) {
  try {
    return await failAfter(10, 'ECONNREFUSED 127.0.0.1:5432');
  } catch (err) {
    throw new Error(`Failed to load user ${id}`, { cause: err });
  }
}
try { await loadUser(7); } catch (e) {
  console.log('3. wrapped →', e.message, '| cause:', e.cause.message);
}

// 4. Retry with exponential backoff
async function retry(fn, { retries = 3, baseMs = 50 } = {}) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await fn(attempt);
    } catch (err) {
      if (attempt > retries) throw err;
      const delay = baseMs * 2 ** (attempt - 1);
      console.log(`   attempt ${attempt} failed (${err.message}) → retry in ${delay}ms`);
      await okAfter(delay);
    }
  }
}
const value = await retry((attempt) => (attempt < 3 ? failAfter(5, 'flaky') : okAfter(5, 'success on 3rd try')));
console.log('4. retry →', value);
