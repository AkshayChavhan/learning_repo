// ESM is NOT wrapped in a function and is ALWAYS strict mode.
console.log('ESM top-level this =', this);
try { undeclared = 1; } catch (e) { console.log('sloppy assignment  →', e.constructor.name); }
