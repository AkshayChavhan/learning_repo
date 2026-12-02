// tut01 — Node exits when the event loop has nothing left to wait for.
const timer = setInterval(() => console.log('still alive…'), 300);
timer.unref(); // "don't keep the process alive just for me"

setTimeout(() => console.log('last real work done'), 700);
process.on('exit', (code) => console.log(`exit with code ${code}`));
