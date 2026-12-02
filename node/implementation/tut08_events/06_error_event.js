// 'error' is SPECIAL: emitting it with NO listener THROWS (and usually crashes the process).
import { EventEmitter } from 'node:events';

const db = new EventEmitter();
try {
  db.emit('error', new Error('connection lost'));         // no 'error' listener!
} catch (err) {
  console.log('1. no listener → THROWN:', err.message);
}

try {
  db.emit('error', 'just a string');                        // non-Error values get wrapped
} catch (err) {
  console.log('2. non-Error   →', err.code, '|', err.message);
}

db.on('error', (err) => console.log('3. with listener → handled:', err.message));
db.emit('error', new Error('connection lost'));
console.log('4. process still alive ✅');
