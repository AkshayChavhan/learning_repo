// Same API, but exported as an object literal with inline functions.
// Node's static scanner (cjs-module-lexer) can't detect these names.
module.exports = {
  greet: (name) => `Hello, ${name}!`,
  version: '1.0.0',
};
