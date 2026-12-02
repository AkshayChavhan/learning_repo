// Last-resort handlers. Log, clean up, then EXIT — the app state may be corrupted.
process.on('uncaughtException', (err, origin) => {
  console.error(`💥 ${origin}: ${err.message}`);
  process.exit(1);
});
process.on('unhandledRejection', (reason) => {
  console.error(`💥 unhandledRejection: ${reason.message}`);
  process.exit(1);
});

const kind = process.argv[2];
if (kind === 'throw')  setTimeout(() => { throw new Error('bug in a timer'); }, 10);
if (kind === 'reject') Promise.reject(new Error('nobody caught this promise'));
