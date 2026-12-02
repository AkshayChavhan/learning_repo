// Real use of nextTick: emit AFTER the caller has had a chance to attach listeners.
const { EventEmitter } = require('node:events');

class BadConn extends EventEmitter {
  constructor() { super(); this.emit('ready'); }                              // too early!
}
class GoodConn extends EventEmitter {
  constructor() { super(); process.nextTick(() => this.emit('ready')); }      // after current code
}

new BadConn().on('ready', () => console.log('BadConn ready'));   // never prints
new GoodConn().on('ready', () => console.log('GoodConn ready ✅'));
