// The common pattern: your own class EXTENDS EventEmitter.
import { EventEmitter } from 'node:events';

class Timer extends EventEmitter {
  constructor(seconds) {
    super();
    this.seconds = seconds;
  }
  start() {
    this.emit('start', this.seconds);
    let left = this.seconds;
    const id = setInterval(() => {
      left--;
      this.emit('tick', left);
      if (left === 0) {
        clearInterval(id);
        this.emit('done');
      }
    }, 100);
  }
}

const t = new Timer(3);
t.on('start', (s) => console.log(`⏱️  started: ${s}s`));
t.on('tick', (left) => console.log(`   tick… ${left} left`));
t.on('done', () => console.log('✅ done!'));
t.start();
