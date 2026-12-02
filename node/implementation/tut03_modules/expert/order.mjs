// Static imports are HOISTED: dependencies run before ANY line of this file.
console.log('main: line 1');
import './dep.mjs';
console.log('main: line 3');
