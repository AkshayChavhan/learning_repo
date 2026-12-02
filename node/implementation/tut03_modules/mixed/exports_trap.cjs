// CJS trap: `exports` is just a shortcut variable pointing at module.exports.
// exports === module.exports  (at the start)

exports.a = 1;               // ✅ adds a property to the shared object
console.log('same object?', exports === module.exports);

exports = { b: 2 };          // ❌ only re-points the LOCAL variable; module.exports is unchanged
console.log('same object?', exports === module.exports);
