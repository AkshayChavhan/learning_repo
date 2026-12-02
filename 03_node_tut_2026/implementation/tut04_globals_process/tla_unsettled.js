// Top-level await on a promise that NEVER settles → Node exits with code 13.
await new Promise(() => {});
