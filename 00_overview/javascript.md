# JavaScript: Interview Revision

One file to recall JavaScript fast before an interview: language core, async, browser, internals, polyfills.
Outputs were run on Node 24 as plain (sloppy, CommonJS) scripts. `// →` marks a line's value; `⏎` in an output block means a new printed line.

## 🗺️ Map
```text
  LANGUAGE CORE                 FUNCTIONS & SCOPE               OBJECTS
  types, coercion ──┐           execution context ──┐          prototypes ──┐
  var/let/const ────┤           hoisting / TDZ ─────┤          classes ─────┤
  operators ────────┤           scope, closures ────┤          copy/freeze ─┤
  strings, numbers ─┤           this, call/bind ────┤          arrays ──────┤
                    └───────────────────┬───────────┘────────────┬─────────┘
                                        ▼                        ▼
                    ════════════════ JAVASCRIPT ════════════════════
                                        ▲                        ▲
                    ┌───────────────────┴───────────┐────────────┴─────────┐
  event loop ───────┤           DOM events ─────────┤          generators ──┤
  promises ─────────┤           delegation ─────────┤          Proxy/Weak* ─┤
  async/await ──────┤           debounce/throttle ──┤          modules ─────┤
  cancel, races ────┘           storage, security ──┘          memory / V8 ─┘
  ASYNC                         BROWSER                        ADVANCED
```
| Basics | Functions and objects | Async and browser | Advanced |
|---|---|---|---|
| [1 Engine & runtime](#s1) | [7 Functions](#s7) | [17 Event loop](#s17) | [25 Iterators & generators](#s25) |
| [2 var / let / const](#s2) | [8 Execution context](#s8) | [18 Promises](#s18) | [26 Map, Weak*, Proxy](#s26) |
| [3 Data types](#s3) | [9 Scope, hoisting, TDZ](#s9) | [19 async / await](#s19) | [27 Modules](#s27) |
| [4 Numbers & strings](#s4) | [10 Closures](#s10) | [20 Async patterns](#s20) | [28 Memory, GC, V8](#s28) |
| [5 Coercion & operators](#s5) | [11 this](#s11) | [21 Errors](#s21) | [29 Patterns & regex](#s29) |
| [6 Loops & conditionals](#s6) | [12 Prototypes](#s12) | [22 DOM & events](#s22) | [30 Polyfills](#s30) |
| | [13 Classes](#s13) | [23 Debounce / throttle](#s23) | [Output questions](#out) |
| | [14 Objects & copying](#s14) | [24 Network, storage, security](#s24) | [Interview Q&A](#qa) |
| | [15 Arrays](#s15) | | [Traps](#traps) |
| | [16 ES6+](#s16) | | [Final checklist](#last) |

## ⚡ 10-minute revision
1. **One call stack.** JS runs one thing at a time; the host (browser/Node) does the waiting, the **event loop** brings results back.
2. **Order:** sync → all microtasks (promises) → maybe render → one macrotask (timer, event) → repeat.
3. **Execution context** has two phases: creation (bind names, set `this`) and execution (run lines).
4. **Hoisting:** `var` → `undefined`; `let`/`const`/`class` → TDZ; function declaration → fully usable.
5. **`const`** locks the binding, not the object's contents.
6. **8 falsy values:** `false 0 -0 0n "" null undefined NaN`. `[]` and `{}` are truthy.
7. **`typeof null` is `"object"`** (historic bug). Use `Array.isArray` for arrays.
8. **`===`** compares without coercion. The one good `==` is `x == null`.
9. **`+` concatenates** if either side becomes a string. Other arithmetic converts to numbers.
10. **`??`** falls back only on `null`/`undefined`; **`||`** on any falsy value.
11. **Arguments are always passed by value.** For objects that value is a reference ("call by sharing").
12. **Closure** = function + the lexical environment where it was created. It captures variables, not values.
13. **`let` in a `for` loop** makes a new binding per iteration; `var` shares one.
14. **`this`** depends on the call: `new` > bind/call/apply > `obj.fn()` > plain call. Arrows take the outer `this`.
15. **Prototype chain:** missing property → look at `[[Prototype]]` → … → `null`.
16. **Classes** are mostly sugar over prototypes, plus TDZ, strict mode, `new`-only and true `#private`.
17. **Spread is a shallow copy.** Use `structuredClone` for deep (it throws on functions).
18. **`sort()` compares strings by default** and mutates. Use `(a, b) => a - b`, or `toSorted`.
19. **Promise** settles once. The executor is sync; `.then` callbacks are always async.
20. **all** = every success; **allSettled** = full report; **race** = first settled; **any** = first success.
21. **`await`** pauses only its own function; the rest continues as a microtask.
22. **`fetch` does not reject on 404/500.** Check `res.ok`.
23. **Delegation:** one listener on the parent, find the child with `e.target.closest()`.
24. **Debounce** = after silence; **throttle** = at most once per interval.
25. **GC** frees what is **unreachable** from roots. A leak is an accidental reference.

## <a id="s1"></a>1. Engine & runtime ⭐
**JavaScript** is a dynamic, single-threaded, garbage-collected language. The **engine** runs code; the **host** supplies timers, network and DOM.

- **Engine:** parser, call stack, heap, GC, JIT. V8 (Chrome, Edge, Node), SpiderMonkey (Firefox), JavaScriptCore (Safari).
- **Host** (browser, Node): `setTimeout`, `fetch`, DOM, files, the event loop.
```text
 source → tokens → AST → bytecode (Ignition) → baseline (Sparkplug)
                                             → mid tier (Maglev) → optimized (TurboFan)
                                                        ▲ hot code          │ wrong type guess
                                                        └──── deopt ────────┘
```
- **Compiled or interpreted?** Both. Code starts as bytecode, then hot code is **JIT** compiled.
- **Extra threads** are opt-in: Web Workers (browser), `worker_threads` (Node). They talk by messages.
- **`"use strict"`**: undeclared assignment throws, plain-call `this` is `undefined`, writing a frozen property throws, duplicate params banned. **Modules and class bodies are always strict.**

## <a id="s2"></a>2. var / let / const 🔥
| | `var` | `let` | `const` |
|---|---|---|---|
| **Scope** | function | block | block |
| **Hoisted** | yes, as `undefined` | yes, in TDZ | yes, in TDZ |
| **Redeclare, same scope** | ✅ | ❌ SyntaxError | ❌ SyntaxError |
| **Reassign** | ✅ | ✅ | ❌ TypeError |
| **Top level of a classic script** | becomes `window.x` | not on `window` | not on `window` |
| **Loop closure** | one shared variable | new per iteration | new per `for...of` pass |
- **Rule:** `const` by default, `let` when it changes, avoid `var`.
- **Gotcha:** `const user = {}` still allows `user.name = "x"`. Freeze with `Object.freeze` (shallow).

## <a id="s3"></a>3. Data types 🔥
**7 primitives** (immutable, compared by value): `string number boolean null undefined symbol bigint`. Everything else is an **object** (compared by identity).

- `typeof null` and `typeof []` are `"object"`; functions and classes are `"function"`; `typeof NaN` is `"number"`.
- `typeof undeclared` is `"undefined"`, safe; but a TDZ variable still throws.

| | `undefined` | `null` |
|---|---|---|
| Meaning | not set (JS does it) | deliberately empty (you do it) |
| `Number(x)` | `NaN` | `0` |
| Triggers default param | ✅ | ❌ |
| In `JSON.stringify` object | key removed | kept as `null` |
```text
 PRIMITIVE: copy the value            OBJECT: copy the reference
 a [1]   b [1]  independent           a ──┐
                                      b ──┴──► { n: 1 }  same object
```
```js
function change(o) { o.n = 2; o = { n: 99 }; }   // mutate, then rebind local name
const obj = { n: 1 };
change(obj);
console.log(obj.n);
```
```text
2
```
- **Why 2:** mutation is visible to the caller; rebinding the parameter is not. That is **call by sharing**, not pass by reference.
- "Primitives on stack, objects on heap" is a **teaching model**. Real engines also keep strings and captured variables on the heap.

## <a id="s4"></a>4. Numbers & strings ⭐
**Number** is a 64-bit IEEE-754 float. **BigInt** is for exact integers beyond `2^53 - 1`.
```js
0.1 + 0.2                    // → 0.30000000000000004
2 ** 53 === 2 ** 53 + 1      // → true
isNaN("abc")                 // → true
Number.isNaN("abc")          // → false
Number("")                   // → 0
Number("42px")               // → NaN
Math.round(-2.5)             // → -2
(1.005).toFixed(2)           // → '1.00'
```
| Need | Use | Gotcha |
|---|---|---|
| Compare floats | `Math.abs(a-b) < eps` | `Number.EPSILON` only suits values near 1; scale it for big numbers |
| Money | Integer cents or decimal library | Never raw floats |
| Drop decimals | `Math.trunc` | `x \| 0` overflows past 32 bits |
| Random int | `Math.floor(Math.random()*(max-min+1))+min` | Not secure; use `crypto` |
| BigInt | `10n + BigInt(5)` | `10n + 5` throws; `JSON.stringify(10n)` throws; `Math.*` rejects it |

**Strings are immutable**; every method returns a new string.

- `slice` takes negatives; `substring` turns them into 0 and swaps ends; `substr` is legacy.
- `replace` changes only the first match; `replaceAll` or `/g` all. `at(-1)` works, `s[-1]` is `undefined`.
- `"🙂".length` is **2** (UTF-16 units). `[..."🙂"].length` is 1 (code points). For visible characters use `Intl.Segmenter`.
- `"10" < "9"` is `true`: string comparison goes character by character.

## <a id="s5"></a>5. Coercion, equality & operators 🔥
**Coercion** = automatic type conversion. An object becomes primitive via `Symbol.toPrimitive`, else `valueOf`, then `toString` (order flips for string hint).

| `==` rule | Example |
|---|---|
| Same type → like `===` | `NaN == NaN` is `false` |
| `null` equals only `undefined` | `null == 0` is `false` |
| boolean → number | `true == "1"` |
| string vs number → number | `"5" == 5` |
| object vs primitive → ToPrimitive | `[1] == 1` |
```js
[] == ![]            // → true
[] + {}              // → '[object Object]'
1 + "2" + 3          // → '123'
"5" - 2              // → 3
undefined + 1        // → NaN
[10] * "2"           // → 20
null >= 0            // → true
null == 0            // → false
3 > 2 > 1            // → false
```
- **`[] == ![]`**: `![]` is `false` → `0`; `[]` → `""` → `0`. So `0 == 0`.
- **`{} + []`** typed as a console statement may parse `{}` as a block and print `0`. As an expression it is `"[object Object]"`.
- **`null >= 0`** uses number conversion; `==` has its own null rule. Hence the mismatch.
- **`Object.is`** is like `===`, except `NaN` equals `NaN` and `+0` differs from `-0`.

| Operator | Falls back / assigns when left is | Note |
|---|---|---|
| `a \|\| b` | falsy | loses valid `0`, `""`, `false` |
| `a ?? b` | `null`/`undefined` | cannot mix with `\|\|`/`&&` without parentheses |
| `a && b` | truthy → gives `b` | guard pattern |
| `a \|\|= b`, `a &&= b`, `a ??= b` | same tests | assign only when needed |
| `a?.b`, `a?.[k]`, `a?.()` | stops if left is nullish | the **whole rest of the chain** is skipped |
- **Precedence, high to low:** `()` and `. ?.` → `! typeof ++` → `**` → `* / %` → `+ -` → `< >` → `== ===` → `&&` → `||`/`??` → `?:` → `=`.
- `x++` returns the **old** value; `++x` the new one. `-2 ** 2` is a SyntaxError; write `(-2) ** 2`.

## <a id="s6"></a>6. Loops & conditionals 💡
| Loop | Iterates | Early exit | Use for |
|---|---|---|---|
| `for` | counter | ✅ | index control |
| `while` / `do...while` | condition | ✅ | unknown count / runs body at least once |
| `for...of` | **values** of an iterable | ✅ | arrays, strings, Map, Set |
| `for...in` | **enumerable string keys**, inherited too | ✅ | plain objects (rare) |
| `forEach` | array values | ❌ | side effects only |
- **`for...in` on arrays** gives string indexes and inherited keys. Avoid.
- **`break` inside `forEach`** is a SyntaxError. Use `for...of`, `some` or `every`.
- **`switch`** matches with `===` and falls through without `break`. Wrap `case` bodies in `{ }` when using `let`.

## <a id="s7"></a>7. Functions ⭐
| | Declaration | Expression | Arrow |
|---|---|---|---|
| Callable before its line | ✅ | ❌ | ❌ |
| Own `this` / `arguments` | ✅ | ✅ | ❌ |
| `new` / `prototype` | ✅ | ✅ | ❌ |
- **Calling an expression early:** `const f` → **ReferenceError** (TDZ). `var f` → **TypeError** (it is `undefined`).
- **Parameter** = name in the definition; **argument** = value in the call. No `return` → `undefined`.
- **Default params** run at call time, only for `undefined`. **Rest** `(...args)` is a real array; `arguments` is array-like.
- **Arrow returning an object** needs parentheses: `() => ({ id: 1 })`.

| Term | Meaning |
|---|---|
| **Higher-order** | Takes or returns a function (`map`, `debounce`) |
| **Callback** | Function handed over to be called by someone else; can be sync (`map`) or async (`setTimeout`) |
| **Pure** | Same input → same output, no side effects |
| **Currying** | `f(a,b,c)` → `f(a)(b)(c)` |
| **Partial application** | Fix some args now, rest later (`bind`) |
| **Compose / memoize** | `pipe(f, g)(x)` = `g(f(x))`; memoize caches results by arguments |
- **Tail-call optimization** is in the spec, but only JavaScriptCore ships it. Use a loop or trampoline for deep recursion.

## <a id="s8"></a>8. Execution context & call stack 🔥
An **execution context (EC)** is the workspace for running code: its variables, its outer link and its `this`.
```text
 CREATION PHASE                          EXECUTION PHASE
 ─ var x            → undefined          ─ run line by line
 ─ let / const / class → uninitialized   ─ assign values
 ─ function f(){}   → whole function     ─ each call pushes a new EC
 ─ outer environment link set            ─ return pops it
 ─ this decided (from how it was called)
```
The **call stack** is LIFO: the running EC is on top, the global EC at the bottom.

| EC type | Created | `this` |
|---|---|---|
| **Global** | script starts | `window` in a classic script (even in strict mode) |
| **Module** | module evaluated | `undefined` in ESM; `module.exports` in CommonJS |
| **Function** | **each call** gets a new one | set by the call |
| **Eval** | `eval()` | avoid: security and optimization cost |

| | VariableEnvironment | LexicalEnvironment |
|---|---|---|
| Holds | `var`, **top-level function declarations** of the function | `let`, `const`, `class`, block-level functions |
| On block entry | unchanged | **new one**, linked to the old |
| So | `var` leaks out of blocks | `let` stays in the block |
- **Stack overflow** = too many ECs: `RangeError: Maximum call stack size exceeded`.
- An EC is popped on return, but its **environment survives in the heap** if a closure uses it.
- **`new Function()`** code sees only global scope. Direct **`eval`** sees the local scope. Node's `vm` is **not** a security boundary.

## <a id="s9"></a>9. Scope, hoisting & TDZ 🔥
**Scope** = where a name is visible. JS scope is **lexical**: decided by where code is written, not where it is called.
```text
 lookup goes UP only:   block → function → … → module/script → global → ReferenceError
```
**Hoisting** = names are bound at scope entry, before code runs. Nothing physically moves.

| Declaration | Before its line | Scope |
|---|---|---|
| `var x = 1` | `undefined` | function |
| `let` / `const` / `class` | **ReferenceError** (TDZ) | block |
| `function f(){}` | fully usable | function; block in strict mode |
| `var f = () => {}` | `undefined`; calling → TypeError | function |
| `import x` | usable (imports are hoisted) | module |

**TDZ (temporal dead zone)** = from entering the scope until the declaration runs. "Temporal": it is about time, not position.
```js
let x = "outer";
try {
  console.log(x);      // inner x shadows outer, still in TDZ
  let x = "inner";
} catch (e) { console.log(e.name + ": " + e.message); }
const later = () => ready;   // fine: read happens later
let ready = "ok";
console.log(later());
```
```text
ReferenceError: Cannot access 'x' before initialization ⏎ ok
```
- This error **proves** `let` is hoisted; otherwise the outer `x` would print.
- `typeof x` is safe for undeclared names but **throws in the TDZ**.
- **Shadowing:** an inner `let` may shadow an outer `var`. The reverse in one function is a SyntaxError.
- **Same name:** function declaration wins during creation; later `var x = 1` assignment overwrites it.

## <a id="s10"></a>10. Closures 🔥
A **closure** is a function plus a reference to the lexical environment where it was **created** (`[[Environment]]`). It works even after the outer function returned.
```text
 makeCounter() returned, EC popped
 inc  ──[[Environment]]──┐
 get  ──[[Environment]]──┴──► { count: 2 }   alive in heap, shared by both
```
```js
function makeCounter() {
  let count = 0;                      // private
  return { inc: () => ++count, get: () => count };
}
const a = makeCounter(), b = makeCounter();
a.inc(); a.inc(); b.inc();
console.log(a.get(), b.get(), a.count);
```
```text
2 1 undefined
```
- **Captures** the variable, not a copy. Each outer call makes a **new** environment.
- **Not only returned functions:** callbacks, timers and listeners close over variables too.
- **Used in** private state, currying, memoize, debounce, module pattern, React hooks. **Cost:** captured data stays alive.
- **Loop bug:** `for (var i…) setTimeout(() => log(i))` prints `3 3 3`. Fixes: `let`, an IIFE/factory, or `setTimeout(log, 0, i)`.
- **V8 detail:** it keeps only variables that **some** inner function uses. But closures from one scope **share** that context, so one closure can keep another's big data alive.

## <a id="s11"></a>11. this, call / apply / bind 🔥
**`this`** is decided by **how the function is called**. Arrows have no own `this`; they use the enclosing one.

| Priority | Call form | `this` |
|---|---|---|
| 1 | `new Fn()` | the new object |
| 2 | `fn.call(o)` / `apply` / bound | `o` |
| 3 | `obj.fn()` | `obj` (left of the dot) |
| 4 | `fn()` | `undefined` (strict) or global object (sloppy) |
| n/a | arrow | outer `this`, cannot be changed |
| n/a | DOM listener (normal function) | `event.currentTarget` |

**`call(o, a, b)`**: runs now, **c**ommas. **`apply(o, [a, b])`**: runs now, **a**rray. **`bind(o, a)`**: returns a new function, `this` fixed.
```js
"use strict";
const user = {
  name: "Ravi",
  regular() { return this?.name; },
  arrow: () => this?.name,
  nested() { return [1].map(() => this.name)[0]; },
};
const lost = user.regular;
console.log(user.regular(), user.arrow(), user.nested(), lost());
console.log(user.regular.bind({ name: "A" }).call({ name: "B" }));
```
```text
Ravi undefined Ravi undefined ⏎ A
```
- **Object literals do not create `this`.** An arrow "method" sees the outer `this`.
- **Lost `this`:** `setTimeout(obj.fn)`, destructured methods, passing `obj.fn` as a callback. Fix: arrow wrapper, `bind`, or class field arrow.
- A bound function can't be re-bound, but **`new bound()` ignores the bound `this`**.

## <a id="s12"></a>12. Prototypes & inheritance 🔥
Every object has a hidden **`[[Prototype]]`** link. Property lookup walks this chain until found or `null`.
```text
 rex ──[[Prototype]]──► Dog.prototype ──► Animal.prototype ──► Object.prototype ──► null
  │ own: name            bark()             speak()              toString()
 Dog (function) ──.prototype──► the object given to instances
 Dog (function) ──[[Prototype]]──► Animal   (with extends; static inheritance)
```
- **`prototype`** lives on constructors and becomes the `[[Prototype]]` of their instances.
- **`[[Prototype]]`** is every object's real link. Read it with `Object.getPrototypeOf(o)`; `__proto__` is the legacy accessor.

**What `new Fn(a)` does:** 1) create an empty object, 2) link it to `Fn.prototype`, 3) run `Fn` with `this` = object, 4) return it, unless `Fn` returns its own object.
```js
function Animal(name) { this.name = name; }
Animal.prototype.speak = function () { return this.name + " speaks"; };
function Dog(name) { Animal.call(this, name); }          // own data
Dog.prototype = Object.create(Animal.prototype);         // link methods
Dog.prototype.constructor = Dog;                         // repair
const rex = new Dog("Rex");
console.log(rex.speak(), Object.hasOwn(rex, "speak"), rex instanceof Animal);
```
```text
Rex speaks false true
```
- **Reads** walk the chain; **writes** create an own property (**shadowing**), unless a setter or read-only property is found up the chain.
- **`instanceof`** checks whether `Fn.prototype` is in the chain. It can fail across iframes.

## <a id="s13"></a>13. Classes ⭐
```js
class Account {
  static count = 0;            // on the class
  #balance = 0;                // truly private
  constructor(owner) { this.owner = owner; Account.count++; }
  get balance() { return this.#balance; }
  deposit(n) { this.#balance += n; return this; }   // on prototype, chainable
}
class Savings extends Account {
  constructor(owner, rate) { super(owner); this.rate = rate; }
  deposit(n) { return super.deposit(n * (1 + this.rate)); }
}
const s = new Savings("Asha", 0.5);
console.log(s.deposit(100).balance, Account.count, Object.keys(s));
```
```text
150 1 [ 'owner', 'rate' ]
```
- **vs ES5 constructor:** must use `new`, has a TDZ, strict body, non-enumerable methods, real `#private`, and can extend `Error`/`Array` properly.
- In a subclass, **call `super()` before `this`**, or ReferenceError.
- **Field arrow** (`fn = () => {}`) keeps `this` but makes **one copy per instance**; prototype methods are shared.
- **No multiple inheritance.** Use mixins: `const CanFly = Base => class extends Base { fly() {} }`.

## <a id="s14"></a>14. Objects & copying 🔥
**Ways to create:** literal, `new Fn`, `class`, `Object.create(proto)`, factory function, `Object.fromEntries`.

- `Object.keys/values/entries`: own enumerable string keys. `Object.hasOwn(o, k)`: own; `k in o`: chain too.
- **`seal`** blocks add and delete. **`freeze`** also blocks changing values. **`preventExtensions`** blocks only add. All shallow.
- `Object.defineProperty` flags default to `false`. `Object.groupBy(arr, fn)` groups (ES2024).

**Descriptor:** data = `value, writable, enumerable, configurable`; accessor = `get, set, enumerable, configurable`.

| Copy | Nested | Date | Map/Set | Functions | `undefined` | Cycles | Prototype |
|---|---|---|---|---|---|---|---|
| `{...o}` / `Object.assign` | shared | shared | shared | shared | kept | shared | lost with spread |
| `JSON.parse(JSON.stringify(o))` | deep | **string** | `{}` | dropped | dropped | **throws** | lost |
| `structuredClone(o)` | deep | ✅ | ✅ | **throws** | kept | ✅ | lost |
```js
const o = { n: 1, in: { m: 1 } };
const c = { ...o };
c.n = 9; c.in.m = 9;
console.log(o);
console.log(Object.keys({ b: 1, 2: 1, a: 1, 1: 1 }));
```
```text
{ n: 1, in: { m: 9 } } ⏎ [ '1', '2', 'b', 'a' ]
```
- **Key order:** integer-like keys ascending, then strings by insertion, then symbols.
- **Keys are strings or symbols.** Any object used as a key becomes `"[object Object]"`; use `Map`.
- `const copy = { ...o, in: { ...o.in, m: 2 } }` is the immutable nested update.

## <a id="s15"></a>15. Arrays 🔥
| Mutates | Copies (ES2023 twin) | Gotcha |
|---|---|---|
| `sort`, `reverse`, `arr[i] = v` | `toSorted`, `toReversed`, `with(i, v)` | `sort` default is **string** order |
| `splice(i, del, ...add)` | `toSpliced` | returns **removed** items |
| `push pop shift unshift` | spread, `slice`, `concat` | `shift`/`unshift` reindex: O(n) |

| Method | Returns | Use |
|---|---|---|
| `map` / `filter` | new array | transform / keep matches |
| `reduce` | **anything** | sum, group, index |
| `forEach` | `undefined` | side effects; ignores promises |
| `find` / `findLast` | item or `undefined` | one match |
| `findIndex` / `indexOf` | index or `-1` | position |
| `some` / `every` | boolean, stops early | checks; on `[]` → `false` / `true` |
| `includes` | boolean | finds `NaN`; `indexOf` does not |
| `flat(d)` / `flatMap` | new array | flatten; default depth 1 |
```js
[10, 9, 1].sort()                                        // → [ 1, 10, 9 ]
[10, 9, 1].toSorted((a, b) => a - b)                     // → [ 1, 9, 10 ]
["1", "2", "3"].map(parseInt)                            // → [ 1, NaN, NaN ]
[1, 2, 3].map(n => { n * 2 })                            // → [ undefined, undefined, undefined ]
[...new Set([1, 1, 2])]                                  // → [ 1, 2 ]
["a", "b", "a"].reduce((m, x) => (m[x] = (m[x] ?? 0) + 1, m), {})  // → { a: 2, b: 1 }
[, 1].map(() => 0)                                       // → [ <1 empty item>, 0 ]
```
- **`reduce` on `[]` without an initial value throws.** Always pass one, and return the accumulator.
- **Holes** (`[,1]`, `new Array(3)`) are skipped by `map`/`forEach`.
- **`[1] === [1]` is false:** identity, not contents.
- **`sort` is stable** (ES2019). Comparator: negative → a first.

## <a id="s16"></a>16. ES6+ ⭐
| Feature | One-liner | Gotcha |
|---|---|---|
| Destructuring | `const { a: x = 1, ...rest } = o` | defaults only for `undefined`; destructuring `null` throws |
| Spread / rest | expand / collect `...` | spread is shallow |
| Tagged template | ``tag`a${x}` `` → `tag(strings, x)` | used for escaping, SQL, CSS-in-JS |
| **Symbol** | unique key | skipped by `Object.keys`/JSON; **not private** (`getOwnPropertySymbols`) |
| Well-known symbols | `Symbol.iterator`, `asyncIterator`, `toPrimitive`, `hasInstance` | hook into language behavior |
| **Set** | unique values, SameValueZero | objects compared by identity |

| Year | Remember |
|---|---|
| **2015** | let/const, arrows, classes, promises, modules, Map/Set, generators, Proxy |
| **2016–19** | `includes`, `**`, async/await, `Object.entries`, object spread, `finally`, `flat`, `fromEntries` |
| **2020–21** | `?.`, `??`, BigInt, `import()`, `allSettled`, `??=`, `replaceAll`, `Promise.any`, `WeakRef` |
| **2022–23** | class fields, `#private`, top-level await, `at`, `Error.cause`, `hasOwn`, `toSorted`, `with`, `findLast` |
| **2024–25** | `Object.groupBy`, `Promise.withResolvers`; Set `union`/`intersection`, iterator helpers, `Promise.try` |

## <a id="s17"></a>17. Event loop 🔥
The **event loop** runs queued callbacks when the call stack is empty.
```text
 ┌─────────────┐  hands off   ┌──────────────────────────────┐
 │ CALL STACK  │ ───────────► │ HOST: timers, network, events │
 └─────▲───────┘              └───────┬───────────────┬───────┘
       │                              ▼               ▼
       │                     MICROTASKS          MACROTASKS
       │                     then/await          setTimeout, events,
       │                     queueMicrotask      I/O, MessageChannel
       │                     MutationObserver
       └── 1 run one macrotask (the script is the first)
           2 drain ALL microtasks (new ones too)
           3 browser may render: rAF → style → layout → paint
           4 repeat
```
| | Microtask | Macrotask (task) |
|---|---|---|
| Per turn | **all** drained | **one** |
| Sources | promises, `await`, `queueMicrotask` | timers, events, I/O |
| Risk | infinite chain **starves** timers and rendering | long task (> 50 ms) makes jank |
```js
console.log("1");
setTimeout(() => { console.log("2"); Promise.resolve().then(() => console.log("3")); }, 0);
Promise.resolve().then(() => { console.log("4"); setTimeout(() => console.log("5"), 0); });
Promise.resolve().then(() => console.log("6"));
setTimeout(() => console.log("7"), 0);
console.log("8");
```
```text
1 ⏎ 8 ⏎ 4 ⏎ 6 ⏎ 2 ⏎ 3 ⏎ 7 ⏎ 5
```
- **`setTimeout(fn, 0)`** = minimum delay. Browsers clamp nested timers to about 4 ms; Node uses at least 1 ms.
- **`requestAnimationFrame`** runs before paint. It is **neither** queue, so never promise its order against a timer.
- **Node order:** sync → `process.nextTick` → promises → loop phases: timers → poll (I/O) → check (`setImmediate`). In an **ESM** top level, promise jobs run before `nextTick`.
- **Unblock the thread:** chunk work, `scheduler.yield()` (feature-detect), Web Worker.

## <a id="s18"></a>18. Callbacks & promises 🔥
**Callback problems:** nesting ("hell"), repeated error handling, and **inversion of control** (you trust others to call once). Node style is **error-first**: `cb(err, result)`.

A **promise** is an object for a future result.
```text
            resolve(v) ──► FULFILLED ─┐
 PENDING ──┤                          ├─ settled: never changes again
            reject(e)  ──► REJECTED ──┘
```
| Rule | Detail |
|---|---|
| Executor | runs **synchronously**; a second `resolve`/`reject` is ignored |
| `.then/.catch/.finally` | callbacks always async; each returns a **new** promise |
| Return / throw in a handler | next value (a promise is waited for) / next promise rejects |
| `.catch` returns normally | chain **recovers** |
| `.finally` | gets no value, passes the result through, **unless it throws or returns a rejecting promise** |
| **Resolved ≠ fulfilled** | `resolve(pendingPromise)` locks in but stays pending |

| Combinator | Fulfills | Rejects | Empty input | Use |
|---|---|---|---|---|
| `Promise.all` | all succeed, **input order** | first rejection | fulfills `[]` | need everything |
| `Promise.allSettled` | all settled | **never** for element rejections | fulfills `[]` | partial results |
| `Promise.race` | first settled is success | first settled is failure | **pending forever** | timeout |
| `Promise.any` | first success | all fail → `AggregateError` | rejects | fastest mirror |
```js
const ok = (v, ms) => new Promise(r => setTimeout(r, ms, v)), bad = (v, ms) => new Promise((_, j) => setTimeout(j, ms, v));
const list = () => [ok("A", 60), bad("B", 5), ok("C", 30)];
for (const name of ["all", "race", "any"]) Promise[name](list()).then(v => console.log(name, v), e => console.log(name, "rejected", e));
Promise.allSettled(list()).then(r => console.log(r.map(x => x.status[0]).join()));
```
```text
all rejected B ⏎ race rejected B ⏎ any C ⏎ f,r,f
```
- **None of these cancel** the losing operations. Use `AbortController`.
- **Forgetting `return`** in `.then` makes the next step get `undefined` and not wait.
- `.then(ok, fail)`: `fail` does **not** catch errors thrown in `ok`. A later `.catch` does.
- Unhandled rejection: browser fires `unhandledrejection`; **Node ≥ 15 exits by default**.

## <a id="s19"></a>19. async / await 🔥
**`async`** makes a function always return a promise. **`await`** pauses that function, unwraps the value, or throws the rejection.
```text
 async function f() {        ≈   function f() {
   log("A");                       log("A");                 // sync
   const x = await p;              return Promise.resolve(p)
   log("B", x);                      .then(x => log("B", x)); // microtask
 }                               }
```
```js
async function demo() {
  console.log("start");
  await null;                       // even a non-promise yields once
  console.log("after await");
  try { await Promise.reject(new Error("boom")); }
  catch (e) { console.log("caught", e.message); }
}
demo();
console.log("outside");
```
```text
start ⏎ outside ⏎ after await ⏎ caught boom
```
| Mistake | Fix |
|---|---|
| Sequential awaits of independent work | `await Promise.all([a(), b()])` |
| `forEach(async …)` (not awaited) | `for...of` (in order) or `Promise.all(arr.map(…))` |
| `return p` inside `try` (rejection escapes) | `return await p` |
| Forgot `await` | you hold a Promise object |
| `const a = f(); const b = g(); await a; await b;` | if `b` rejects first it may be unhandled; use `Promise.all` |
- `await` works in async functions and at the **top level of ES modules**. Elsewhere it is a SyntaxError.
- Conceptually, async functions are **generators + promises**: pause, then resume on settle.

## <a id="s20"></a>20. Async patterns ⭐
| Problem | Solution |
|---|---|
| Stale response (race condition) | abort the previous request, or ignore old request IDs |
| Slow request | `AbortSignal.timeout(ms)`; `race` alone does not cancel |
| Flaky request | retry with exponential backoff + jitter; only idempotent calls |
| Too many at once | concurrency limiter |
| CPU-heavy work | Web Worker (no DOM, message passing) |
```js
async function pool(tasks, limit) {          // tasks: () => Promise
  const out = []; let i = 0;
  const worker = async () => { while (i < tasks.length) { const k = i++; out[k] = await tasks[k](); } };
  await Promise.all(Array.from({ length: limit }, worker));
  return out;                                // input order, max `limit` running
}
let running = 0, peak = 0;
const job = v => async () => { peak = Math.max(peak, ++running); await new Promise(r => setTimeout(r, 5)); running--; return v; };
pool([1, 2, 3, 4].map(job), 2).then(r => console.log(r, "peak", peak));
```
```text
[ 1, 2, 3, 4 ] peak 2
```
- **Concurrency** = tasks overlap in time (event loop). **Parallelism** = run at the same instant (workers).
- JS has no data races between lines, but any **`await` is a point where state may change**.

## <a id="s21"></a>21. Error handling ⭐
**Types:** `SyntaxError` (cannot parse), `ReferenceError` (unknown name, TDZ), `TypeError` (wrong type, reassign `const`), `RangeError` (stack overflow, bad length), `AggregateError` (`Promise.any`).
```js
class HttpError extends Error {
  constructor(status, options) { super("HTTP " + status, options); this.name = "HttpError"; this.status = status; }
}
try {
  try { JSON.parse("{"); }
  catch (e) { throw new HttpError(502, { cause: e }); }
} catch (e) { console.log(e.name, e.status, e instanceof Error, e.cause.name); }
```
```text
HttpError 502 true SyntaxError
```
- **`finally` always runs**, and `return` in `finally` **overrides** earlier return/throw. Avoid.
- `try/catch` does **not** catch errors thrown later in a `setTimeout` callback or an un-awaited promise.
- Throw `Error` objects, not strings: you get a stack. Keep the original in `cause`.

## <a id="s22"></a>22. DOM & events 🔥
**DOM** = object tree of the page. **BOM** = browser objects (`window`, `location`, `history`, `navigator`).

- `querySelectorAll` → **static** list; `getElementsByClassName` → **live** collection.
- `textContent` raw and safe; `innerText` rendered, forces layout; `innerHTML` parses HTML, **XSS risk**.
- Attribute = initial HTML value; property = current state (`input.value`).
```text
            window
   CAPTURE ▼   document   ▲ BUBBLE (default)
           ▼    <ul>      ▲
           ▼    <li>      ▲
              TARGET <button>
 addEventListener(type, fn, { capture, once, passive, signal })
```
| API | Does |
|---|---|
| `e.target` | element where the event **started** |
| `e.currentTarget` | element whose listener is running |
| `preventDefault()` | cancels browser action; keeps propagating |
| `stopPropagation()` | stops travel; same-element listeners still run |
| `stopImmediatePropagation()` | also stops same-element listeners |
| `removeEventListener` | needs the **same function** and capture flag |

**Event delegation:** one listener on a parent, using bubbling. Less memory, and it handles items added later.
```js
list.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-id]");
  if (!btn || !list.contains(btn)) return;
  remove(btn.dataset.id);
});
```
- **Do not bubble:** `focus`, `blur`, `mouseenter`, `mouseleave`, `load`, `scroll` on elements. Use `focusin`, `focusout`, `mouseover`, `mouseout`.
- **React 17+** attaches at the root, so `e.stopPropagation()` there **does** stop a bubble listener on `document`. It did not in React 16.

## <a id="s23"></a>23. Debounce & throttle 🔥
```text
 events    x x x x . . . . x x . . . .
 debounce  . . . . . . X . . . . . X .     fires after silence
 throttle  X . . X . . X . . X . . X .     at most once per window
```
| | Debounce | Throttle |
|---|---|---|
| Fires | when events **stop** | at a steady **rate** |
| Timer | reset by every event | not reset |
| Use | search box, validation, autosave, resize end | scroll, mousemove, drag |
- **Visual updates:** use `requestAnimationFrame` throttle.
- **React:** keep the debounced function stable (`useRef`/`useMemo`), and cancel on unmount.
- Debounce does not fix stale responses; add abort. Code: [section 30](#s30).

## <a id="s24"></a>24. Network, storage, rendering, security ⭐
```js
async function getJson(url, { signal } = {}) {
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);   // fetch rejects only on network/CORS/abort
  return res.json();                                    // body can be read once
}
const ctrl = new AbortController();   // ctrl.abort() → rejects with AbortError
```
| | localStorage | sessionStorage | Cookie | IndexedDB |
|---|---|---|---|---|
| Size | about 5 MB | about 5 MB | about 4 KB each | large, quota-based |
| Lifetime | until cleared | tab session | expiry set | until cleared |
| Sent to server | ❌ | ❌ | ✅ matching requests | ❌ |
| JS access | yes | yes | **no if `HttpOnly`** | yes |

| Script tag | Download | Runs | Order kept |
|---|---|---|---|
| plain | blocks parsing | at once | ✅ |
| `defer` | parallel | after parsing | ✅ |
| `async` | parallel | as soon as ready | ❌ |

| Threat | What | Defense |
|---|---|---|
| **XSS** | attacker's script runs in your page | escape output, `textContent`, sanitize HTML, **CSP** |
| **CSRF** | victim's cookies used by another site | `SameSite` cookies, CSRF token, Origin check |
| **CORS** | browser rule controlling cross-origin **reads** | server sends allow headers; it is not authentication |
- **Tokens:** `HttpOnly; Secure; SameSite` cookies resist theft by script; still defend against CSRF.
- `type="module"` scripts are deferred by default.
- **Reflow** = layout recomputed (size, position). **Repaint** = pixels only (color). Batch reads then writes; animate `transform`/`opacity`.
- **JSON.stringify** drops `undefined`, functions and symbols in objects (becomes `null` in arrays); `Date` → string; `NaN` → `null`; BigInt and cycles throw.
- **Core Web Vitals:** LCP (loading), **INP** (interaction, replaced FID in 2024), CLS (layout shift).

## <a id="s25"></a>25. Iterators & generators ⭐
| Protocol | Requires |
|---|---|
| **Iterator** | `next()` → `{ value, done }` |
| **Iterable** | `[Symbol.iterator]()` returning an iterator |
| **Async iterable** | `[Symbol.asyncIterator]()`; used by `for await...of` |

Used by `for...of`, spread, array destructuring, `Array.from`, `Promise.all`. **Plain objects are not iterable.**

A **generator** (`function*`) pauses at `yield` and resumes on `next()`. It is lazy, and is both iterator and iterable.
```js
function* chat() { const name = yield "name?"; return "hi " + name; }
const g = chat();
console.log(g.next(), g.next("Asha"));
function* ids() { let i = 1; while (true) yield i++; }        // infinite but lazy
console.log(ids().filter(n => n % 2).take(3).toArray());      // ES2025 iterator helpers
```
```text
{ value: 'name?', done: false } { value: 'hi Asha', done: true } ⏎ [ 1, 3, 5 ]
```
- The **first `next(v)` value is ignored**: no `yield` is waiting yet.
- `for...of` and spread **ignore the return value**.
- **`yield*`** delegates to another iterable. `g.return()` ends it and runs `finally`; `g.throw(e)` throws at the paused `yield`.
- **vs async/await:** generators pause for a **caller**; async functions pause for a **promise**.

## <a id="s26"></a>26. Map, Set, Weak*, Proxy, Reflect ⭐
| | Object | Map | WeakMap |
|---|---|---|---|
| Keys | string, symbol | **any** | objects, **non-registered symbols** (ES2023) |
| Order | int keys first | insertion | n/a |
| Holds key alive | n/a | ✅ | ❌ |
| Use | records | dynamic keyed data | private data, DOM metadata, caches |
- **Why not iterable?** Contents depend on GC timing.
- A WeakMap holds its **values strongly** while the key lives.
- **WeakRef** / **FinalizationRegistry**: GC timing is not guaranteed; never use for required cleanup.

**Proxy** intercepts operations with **traps**. **Reflect** performs the default operation.
```js
const typed = new Proxy({ age: 1 }, {
  get: (t, k, r) => (k in t ? Reflect.get(t, k, r) : "n/a"),
  set(t, k, v, r) {
    if (k === "age" && !Number.isInteger(v)) throw new TypeError("age must be an integer");
    return Reflect.set(t, k, v, r);               // return true = success
  },
});
typed.age = 30;
try { typed.age = "x"; } catch (e) { console.log(e.message); }
console.log(typed.age, typed.missing);
```
```text
age must be an integer ⏎ 30 n/a
```
- **Traps:** `get set has deleteProperty apply construct ownKeys defineProperty`.
- **Why Reflect?** It passes the **receiver**, so inherited getters get the right `this`.
- **Uses:** validation, defaults, logging, reactive state (Vue 3; Vue 2 used `defineProperty`).
- **Limits:** `set` falsy return throws in strict mode; `proxy !== target`; private fields and Map internals fail through a plain proxy; slower.

## <a id="s27"></a>27. Modules ⭐
| | ES Modules | CommonJS |
|---|---|---|
| Syntax | `import` / `export` | `require` / `module.exports` |
| Resolved | statically, before running | at run time |
| Loading | async capable | sync |
| Export | **live binding** (read-only to importer) | the value of `module.exports` |
| `this` at top | `undefined` | `module.exports` |
| Strict / top-level await | always / ✅ | opt-in / ❌ |
| Tree shaking | ✅ | hard |
- **Named** (`export const a`) = exact names, many. **Default** = one, any import name.
- **Dynamic** `import("./x.js")` returns a promise: code splitting, lazy loading.
- **A module runs once** and is cached: a natural singleton.
- **Circular imports:** ESM gives live bindings (TDZ if read too early); CJS gives a partly filled `exports`.
- Modern Node (22.12+) can `require()` ESM **without top-level await**.
- **Bundler** (Vite, Webpack) joins and splits files; **transpiler** (Babel, TypeScript) rewrites syntax; **polyfill** adds missing APIs.

## <a id="s28"></a>28. Memory, GC & V8 ⭐
```text
 ROOTS (globals, stack, active closures)
   ├──► user ──► address        reachable  → kept
   └──X (no path) old object    unreachable → freed     cycles are fine
```
**Mark-and-sweep:** mark everything reachable from roots, sweep the rest. **Reference counting** fails on cycles; modern engines don't rely on it.

| Generation | Holds | GC | Cost |
|---|---|---|---|
| **Young** | new objects (most die young) | Scavenge (minor), often | fast |
| **Old** | survivors | Mark-Sweep-Compact (major) | slower; much of it concurrent/incremental |

| Leak | Fix |
|---|---|
| Accidental global | strict mode, `const` |
| Forgotten `setInterval` | `clearInterval` |
| Listener on `window`/`document` | remove it, or `{ signal }` |
| Detached DOM node kept in JS | drop the reference |
| Unbounded cache/Map | LRU, TTL, WeakMap |
| Closure over large data | extract only what is needed |
- **Detect:** DevTools Memory → heap snapshot, act, snapshot, **compare**; look at retainers. Node: `--inspect`, `process.memoryUsage()`.
- A removed element's own listener is collectable **if nothing else references the element**.

- **Hidden class** = layout shared by objects with the same keys in the same order. Initialize all fields, same order.
- **Inline cache** remembers the shape at a call site. **Deopt** = a type guess broke, so V8 falls back to slower code.
- `delete` can push an object into slow dictionary mode.
- **Outdated advice:** "`try/catch` and `arguments` are never optimized". Not true since TurboFan. **Measure first.**

## <a id="s29"></a>29. Patterns & regex 💡
- **Module / singleton:** closure or ES module with private state; one instance because modules are cached.
- **Factory:** function returning objects. **Strategy:** object of swappable functions. **Decorator:** wrap a function.
- **Observer / pub-sub:** `on` / `emit`, as in EventEmitter and state stores. **Command:** objects with do/undo.
- **Regex groups:** `(x)` capture, `(?:x)` group, `(?<n>x)` named; `(?=x)`/`(?!x)` lookahead, `(?<=x)`/`(?<!x)` lookbehind; `*?` lazy.
- **Flags:** `g` all, `i` ignore case, `m` multiline, `s` dot matches newline, `u`/`v` unicode, `y` sticky. `test` → boolean, `exec` → match.
- **Trap:** a `g` or `y` regex is **stateful** (`lastIndex`), so repeated `test` calls may alternate true/false.
- **Catastrophic backtracking:** `/(a+)+$/` can freeze the thread (ReDoS).

## <a id="s30"></a>30. Polyfills to write by hand 🔥
Say the edge cases out loud: `this`, arguments, order, empty input, errors, cycles.
### bind
```js
Function.prototype.myBind = function (ctx, ...preset) {
  const fn = this;
  if (typeof fn !== "function") throw new TypeError("not callable");
  function bound(...args) {
    return new.target                       // called with new? ignore ctx
      ? Reflect.construct(fn, [...preset, ...args], new.target === bound ? fn : new.target)
      : fn.apply(ctx, [...preset, ...args]);
  }
  return bound;
};
```
### debounce
```js
function debounce(fn, delay, { leading = false } = {}) {
  let id = null;
  function debounced(...args) {
    const callNow = leading && id === null;
    clearTimeout(id);
    id = setTimeout(() => { id = null; if (!leading) fn.apply(this, args); }, delay);
    if (callNow) fn.apply(this, args);
  }
  debounced.cancel = () => { clearTimeout(id); id = null; };
  return debounced;
}
```
### throttle (leading + trailing)
```js
function throttle(fn, ms) {
  let id = null, last = null;
  return function throttled(...args) {
    if (id !== null) { last = { ctx: this, args }; return; }   // remember latest
    fn.apply(this, args);
    id = setTimeout(function tick() {
      id = null;
      if (last) { const { ctx, args: a } = last; last = null; fn.apply(ctx, a); id = setTimeout(tick, ms); }
    }, ms);
  };
}
```
### Promise.all
```js
function promiseAll(iterable) {
  return new Promise((resolve, reject) => {
    const out = []; let left = 0, i = 0;
    for (const item of iterable) {
      const k = i++; left++;
      Promise.resolve(item).then(v => { out[k] = v; if (--left === 0) resolve(out); }, reject);
    }
    if (i === 0) resolve(out);               // empty input
  });
}
```
### deep clone (cycles, Date, RegExp, Map, Set)
```js
function deepClone(v, seen = new WeakMap()) {
  if (v === null || typeof v !== "object") return v;     // functions are shared
  if (seen.has(v)) return seen.get(v);                   // cycle
  if (v instanceof Date) return new Date(v);
  if (v instanceof RegExp) return new RegExp(v.source, v.flags);
  const out = Array.isArray(v) ? new Array(v.length) : v instanceof Map ? new Map()
    : v instanceof Set ? new Set() : Object.create(Object.getPrototypeOf(v));
  seen.set(v, out);                                      // before recursing
  if (v instanceof Map) v.forEach((x, k) => out.set(deepClone(k, seen), deepClone(x, seen)));
  if (v instanceof Set) v.forEach(x => out.add(deepClone(x, seen)));
  for (const k of Reflect.ownKeys(v)) if (k !== "length" || !Array.isArray(v)) out[k] = deepClone(v[k], seen);
  return out;
}
```
### curry, flat, memoize
```js
const curry = (fn) => function next(...a) {
  return a.length >= fn.length ? fn.apply(this, a) : (...b) => next.apply(this, [...a, ...b]);
};
const flat = (arr, depth = 1) =>
  arr.reduce((out, x) => (Array.isArray(x) && depth > 0 ? out.push(...flat(x, depth - 1)) : out.push(x), out), []);
const memoize = (fn, keyOf = (...a) => JSON.stringify(a), cache = new Map()) => function (...a) {
  const k = keyOf(...a);
  if (!cache.has(k)) cache.set(k, fn.apply(this, a));
  return cache.get(k);
};
```
### Others in one line
- **pipe:** `(...fns) => x => fns.reduce((v, f) => f(v), x)`. **compose:** use `reduceRight`.
- **EventEmitter:** `Map` of event → `Set` of listeners; `once` wraps and removes itself; `emit` loops over a **copy**.
- **call:** put the function on the context under a fresh `Symbol` key, call it, delete the key.
- **LRU:** a `Map` keeps insertion order. On `get`, delete and re-set; when full, drop `map.keys().next().value`.
- **retry:** loop, `try { return await fn() }`, rethrow on the last attempt, wait `ms * 2 ** n` between.

## <a id="out"></a>🧩 Output / coding questions
### Q1. async ordering
```js
async function a1() { console.log("a1 start"); await a2(); console.log("a1 end"); }
async function a2() { console.log("a2"); }
console.log("script start");
setTimeout(() => console.log("timeout"), 0);
a1();
new Promise(r => { console.log("executor"); r(); }).then(() => console.log("then"));
console.log("script end");
```
```text
script start ⏎ a1 start ⏎ a2 ⏎ executor ⏎ script end ⏎ a1 end ⏎ then ⏎ timeout
```
**Why:** code up to the first `await` and the executor are sync; microtasks run in queue order; timers are last.
### Q2. Hoisting and shadowing
```js
var a = 1;
function foo() { console.log(a); var a = 2; console.log(a); }
foo();
console.log(typeof bar);
var bar = 1;
function bar() {}
console.log(typeof bar);
```
```text
undefined ⏎ 2 ⏎ function ⏎ number
```
**Why:** local `var a` shadows the global; the function wins at creation, then `bar = 1` runs.
### Q3. Loops and closures
```js
for (var i = 0; i < 3; i++) setTimeout(() => console.log("var", i));
for (let j = 0; j < 3; j++) setTimeout(() => console.log("let", j));
```
```text
var 3 ⏎ var 3 ⏎ var 3 ⏎ let 0 ⏎ let 1 ⏎ let 2
```
**Why:** one shared `i`; a fresh `j` per iteration.
### Q4. this
```js
const obj = {
  x: 10,
  arrow: () => typeof this.x,
  outer() { const inner = () => this.x; return inner(); },
  broken() { return (function () { return this === globalThis; })(); },
};
console.log(obj.arrow(), obj.outer(), obj.broken());
```
```text
undefined 10 true
```
**Why:** arrow method uses the module's `this`; inner arrow inherits `obj`; a plain sloppy call gets the global object.
### Q5. Promise chain
```js
Promise.resolve(1)
  .then(x => { throw new Error("boom"); })
  .then(x => console.log("skipped"))
  .catch(e => { console.log(e.message); return 42; })
  .finally(() => 99)
  .then(x => console.log(x));
```
```text
boom ⏎ 42
```
**Why:** `catch` recovers; the value returned by `finally` is ignored.
### Q6. Object keys
```js
const k1 = { id: 1 }, k2 = { id: 2 }, store = {};
store[k1] = "first"; store[k2] = "second";
console.log(store[k1], Object.keys(store));
```
```text
second [ '[object Object]' ]
```
**Why:** both keys stringify to the same text. Use `Map`.
### Q7. finally overrides
```js
function f() { try { return "try"; } finally { return "finally"; } }
let n = 1;
function h() { try { return n; } finally { n = 2; } }
console.log(f(), h(), n);
```
```text
finally 1 2
```
**Why:** `return` in `finally` wins; otherwise the return value was already computed.
### Q8. Prototype shadowing
```js
function P() {}
P.prototype.count = 0;
P.prototype.tags = [];
const x = new P(), y = new P();
x.count++;
x.tags.push("t");
console.log(y.count, y.tags, Object.keys(x));
```
```text
0 [ 't' ] [ 'count' ]
```
**Why:** `count++` writes an own property; `push` mutates the shared array.
### Q9. return await in try
```js
const fail = () => Promise.reject(new Error("x"));
async function noAwait() { try { return fail(); } catch { return "caught"; } }
async function withAwait() { try { return await fail(); } catch { return "caught"; } }
noAwait().catch(() => console.log("escaped"));
withAwait().then(console.log);
```
```text
caught ⏎ escaped
```
**Why:** without `await` the rejection happens outside `try`. (Returning a promise also costs extra ticks, so it prints later.)

## <a id="qa"></a>🎯 Interview Q&A
### Basic
1. **Is JS single-threaded?** Yes, one call stack per agent. Concurrency comes from the event loop and host APIs; real parallelism needs workers.
2. **Compiled or interpreted?** Both. Engines compile to bytecode, interpret it, and JIT-compile hot code.
3. **var vs let vs const?** `var` is function-scoped and starts as `undefined`. `let`/`const` are block-scoped with a TDZ, and `const` can't be reassigned.
4. **`==` vs `===`?** `==` coerces types first, `===` doesn't. I use `===`, except `x == null`.
5. **null vs undefined?** `undefined` means not set; `null` is an intentional empty value. They are loosely equal only to each other.
6. **Falsy values?** `false, 0, -0, 0n, "", null, undefined, NaN`. Empty arrays and objects are truthy.
7. **Why is 0.1 + 0.2 not 0.3?** Binary floats can't store those decimals exactly. I compare with a suitable tolerance or use integers for money.
8. **Pass by value or reference?** Always by value, but an object's value is a reference. So mutation is visible, rebinding isn't.
9. **Declaration vs expression?** A declaration is fully hoisted. An expression follows its variable: `const` throws ReferenceError early, `var` throws TypeError when called.
10. **`??` vs `||`?** `??` only replaces null and undefined, so it keeps `0` and `""`.
11. **map vs forEach?** `map` returns a transformed array; `forEach` returns undefined and can't break.
12. **What does strict mode change?** Silent mistakes throw, and plain-call `this` is undefined. Modules and classes are always strict.
### Intermediate
13. **What is hoisting?** Names are bound when a scope is entered, before code runs. `var` gets undefined, `let`/`const` stay uninitialized, functions are ready.
14. **What is the TDZ?** The time between entering a scope and running a `let`/`const`/`class` declaration. Access there throws ReferenceError.
15. **What is a closure, with a use?** A function that keeps access to its creation scope. I use it for private state, debounce and memoization.
16. **How is `this` decided?** By the call: `new`, then explicit binding, then object before the dot, then default. Arrows use the outer `this`.
17. **call vs apply vs bind?** `call` takes a list, `apply` takes an array, and both run now. `bind` returns a new function with fixed `this`.
18. **Why not arrow methods on objects?** An object literal has no `this` scope, so the arrow sees the outer `this`.
19. **`__proto__` vs `prototype`?** `prototype` belongs to constructors and becomes the instances' link. `__proto__` is the legacy accessor for an object's actual link.
20. **Are classes just sugar?** Mostly, over prototypes. But private fields, TDZ, required `new` and built-in subclassing are more than syntax.
21. **freeze vs seal?** Both stop adding and deleting; `freeze` also stops changing values. Both are shallow.
22. **Explain the event loop.** Run a task, drain all microtasks, maybe render, take the next task. That's why promises beat timers.
23. **Promise states?** Pending, fulfilled, rejected. Once settled it never changes.
24. **all vs allSettled vs race vs any?** All must succeed; full report; first to settle; first to succeed.
25. **async/await vs then?** Same promises underneath. Await reads top to bottom and uses try/catch; combinators are still best for parallel work.
26. **What if I forget await?** I get a promise instead of the value, and errors may become unhandled rejections.
27. **Event delegation?** One parent listener handles children through bubbling. It saves memory and covers elements added later.
28. **preventDefault vs stopPropagation?** One cancels the browser's action, the other stops the event travelling. They're independent.
29. **Debounce vs throttle?** Debounce waits for silence, good for search. Throttle limits the rate, good for scroll.
### Advanced
30. **What happens in an execution context?** Creation binds names, the outer link and `this`; execution runs code. It's popped on return, but closures can keep its environment.
31. **How does async/await work inside?** Like a generator driven by promises: it suspends at `await` and resumes in a microtask.
32. **Microtask starvation?** Microtasks that keep queueing microtasks never let tasks or rendering run. I yield with a task instead.
33. **How do you cancel a fetch?** Pass an AbortController's signal and call `abort()`. It rejects with AbortError.
34. **Prevent race conditions in search?** Debounce input, abort the previous request, and ignore any stale response.
35. **Proxy and Reflect?** Proxy intercepts object operations; Reflect runs the default with the right receiver.
36. **Generators vs async functions?** Generators yield values on the caller's demand; async functions wait for promises.
37. **How does GC work?** Mark-and-sweep from roots, generational in V8: cheap frequent young GC, rarer old GC.
38. **Find a memory leak?** Compare heap snapshots around an action and follow the retainers of growing objects. Usual causes: timers, listeners, caches.
39. **Hidden classes and deopts?** V8 gives same-shaped objects a shared layout and optimizes on it. Changing shapes or types breaks the guess and deoptimizes.
40. **ESM vs CommonJS?** ESM is static with live bindings, so it can be tree-shaken. CommonJS loads synchronously at run time.
41. **XSS vs CSRF vs CORS?** XSS runs attacker code in my page. CSRF abuses my cookies from another site. CORS is the browser rule for cross-origin reads.
42. **Prototypal vs classical inheritance?** Objects delegate to other live objects at runtime, rather than being built from a copied blueprint.
43. **How would you avoid blocking the main thread?** Split work into chunks that yield, or move it to a worker, and measure long tasks.

## <a id="traps"></a>⚠️ Traps
| Wrong belief | Truth |
|---|---|
| `let`/`const` are not hoisted | They are; they're just uninitialized (TDZ) |
| `const` makes objects immutable | Only the binding is fixed |
| Hoisting moves code to the top | Names are bound at scope entry |
| Calling `const f` early is a TypeError | ReferenceError; TypeError is for `var f` |
| Objects are passed by reference | The reference is passed by value |
| Top-level `this` is undefined in strict scripts | Still `window`; it's undefined in **ES modules** |
| Strict mode `fn()` gives `this.name` as undefined | It **throws**: `this` is undefined |
| `setTimeout(fn, 0)` is immediate | After sync code and all microtasks |
| `Promise.all` cancels the others | They keep running |
| `.finally` can never change the result | It can, by throwing or rejecting |
| `fetch` rejects on 404 | Only network, CORS or abort; check `ok` |
| `sort()` sorts numbers | Strings by default, and in place |
| `Number.EPSILON` fits every float comparison | Only near 1 |
| WeakMap keys must be objects | Non-registered symbols too (ES2023) |
| React 17+ `stopPropagation` never stops `document` listeners | It does for bubble listeners; root is below `document` |
| CORS protects the server | It restricts browser reads; authenticate anyway |

## <a id="last"></a>✅ Last-5-minutes checklist
Can you explain, out loud, in under a minute each:

- [ ] `var` / `let` / `const`: scope, hoisting, TDZ?
- [ ] The two phases of an execution context, and what the call stack does?
- [ ] A closure, a use for it, and the loop bug?
- [ ] The `this` priority order, and three ways `this` gets lost?
- [ ] The prototype chain, `new` in four steps, `prototype` vs `[[Prototype]]`?
- [ ] `[] == ![]`, and why `typeof null` is `"object"`?
- [ ] The event loop, with a sync / promise / timer example?
- [ ] All four promise combinators, including empty input?
- [ ] How `await` continues, and sequential vs parallel awaits?
- [ ] Capture → target → bubble, and delegation with `closest`?
- [ ] Debounce vs throttle, and code both?
- [ ] Shallow vs deep copy, and the limits of JSON and `structuredClone`?
- [ ] Map vs WeakMap, Proxy with Reflect, generator `next(v)`?
- [ ] ESM vs CommonJS, live bindings, tree shaking?
- [ ] Mark-and-sweep, five leak causes, how to find one? XSS, CSRF, CORS?
- [ ] `bind`, `Promise.all`, deep clone, `curry`, `flat` without looking?
