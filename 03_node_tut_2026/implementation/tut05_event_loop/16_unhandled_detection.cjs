// Node checks for unhandled rejections AFTER the microtask queue drains.
process.on('unhandledRejection', (r) => console.log(`⚠️  unhandledRejection: ${r.message}`));
process.on('rejectionHandled', () => console.log('✅ rejectionHandled (a .catch arrived late)'));

const early = Promise.reject(new Error('A'));
Promise.resolve().then(() => early.catch(() => console.log('A caught in a microtask — in time')));

const late = Promise.reject(new Error('B'));
setTimeout(() => late.catch(() => console.log('B caught in a timer — too late')), 0);
