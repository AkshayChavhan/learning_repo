// all / allSettled / race / any — 4 ways to wait for MANY promises.
import { okAfter, failAfter } from './fake_api.js';

const jobs = () => [okAfter(100, 'A'), failAfter(50, 'B failed'), okAfter(150, 'C')];

try {
  console.log('all        →', await Promise.all(jobs()));
} catch (e) {
  console.log('all        → rejected FAST with:', e.message);
}

const settled = await Promise.allSettled(jobs());
console.log('allSettled →', settled.map((r) => (r.status === 'fulfilled' ? `✅ ${r.value}` : `❌ ${r.reason.message}`)).join(' | '));

try {
  console.log('race       →', await Promise.race(jobs()));
} catch (e) {
  console.log('race       → first to SETTLE was a rejection:', e.message);
}

console.log('any        →', await Promise.any(jobs()), '(first to FULFILL)');
try {
  await Promise.any([failAfter(10, 'x'), failAfter(20, 'y')]);
} catch (e) {
  console.log('any (all fail) →', e.constructor.name, e.errors.map((x) => x.message));
}
