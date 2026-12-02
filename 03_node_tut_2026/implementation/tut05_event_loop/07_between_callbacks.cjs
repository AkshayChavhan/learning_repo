// Microtasks run after EVERY single macrotask callback (Node 11+), not once per phase.
for (const n of [1, 2]) {
  setTimeout(() => {
    console.log(`timeout ${n}`);
    process.nextTick(() => console.log(`  nextTick inside ${n}`));
    Promise.resolve().then(() => console.log(`  promise inside ${n}`));
  }, 0);
}
