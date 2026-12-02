// Interview classic: build a mini EventEmitter (on, once, off, emit, 'error' rule).
class MyEmitter {
  #events = new Map();                                   // name → array of listeners

  on(name, fn) {
    if (!this.#events.has(name)) this.#events.set(name, []);
    this.#events.get(name).push(fn);
    return this;                                         // chainable
  }

  once(name, fn) {
    const wrapper = (...args) => {
      this.off(name, wrapper);                           // remove BEFORE calling (safe if fn emits again)
      fn.apply(this, args);
    };
    wrapper.original = fn;                               // so off(name, fn) can find it
    return this.on(name, wrapper);
  }

  off(name, fn) {
    const list = this.#events.get(name);
    if (!list) return this;
    const i = list.findIndex((l) => l === fn || l.original === fn);
    if (i !== -1) list.splice(i, 1);
    if (list.length === 0) this.#events.delete(name);
    return this;
  }

  emit(name, ...args) {
    const list = this.#events.get(name);
    if (!list?.length) {
      if (name === 'error') throw args[0] instanceof Error ? args[0] : new Error(`Unhandled error: ${args[0]}`);
      return false;
    }
    for (const fn of [...list]) fn.apply(this, args);    // COPY: listeners may off() during emit
    return true;
  }

  listenerCount(name) { return this.#events.get(name)?.length ?? 0; }
}

const e = new MyEmitter();
e.on('greet', (n) => console.log(`hello ${n}`)).once('greet', (n) => console.log(`(once) welcome ${n}`));
console.log('emit 1 →', e.emit('greet', 'Asha'));
console.log('emit 2 →', e.emit('greet', 'Ravi'));

const bye = () => console.log('bye');
e.once('leave', bye);
e.off('leave', bye);                                     // off() works on once() listeners too
console.log('once+off removed →', e.emit('leave'));

try { e.emit('error', new Error('boom')); } catch (err) { console.log('error rule →', err.message); }
console.log('listenerCount(greet) →', e.listenerCount('greet'));
