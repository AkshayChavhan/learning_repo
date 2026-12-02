// The CALL STACK: functions pile up as they're called, and pop off as they return.
function c() { console.log('  in c → stack:', new Error().stack.split('\n').slice(1, 5).map((l) => l.trim().split(' ')[1]).join(' ← ')); }
function b() { c(); }
function a() { b(); }

console.log('start');
a();
console.log('end (stack is empty again after this line)');
