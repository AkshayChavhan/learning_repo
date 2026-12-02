// tut01 — Blocking the event loop freezes EVERYTHING, including timers.
const start = Date.now();
const t = () => `${String(Date.now() - start).padStart(4)}ms`;

const timer = setInterval(() => console.log(`${t()}  tick`), 500);

setTimeout(() => {
  console.log(`${t()}  ⛔ start 2s CPU loop (blocking)`);
  const end = Date.now() + 2000;
  while (Date.now() < end) {} // busy loop: the one thread is stuck here
  console.log(`${t()}  ✅ CPU loop done`);
}, 1200);

setTimeout(() => clearInterval(timer), 4300);
