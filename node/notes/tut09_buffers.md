# Buffers

A **Buffer** is a fixed-size chunk of **raw bytes** (numbers 0–255). Files, network sockets, crypto and images all deal in bytes, not text.
Mental model: a string is **characters**; a Buffer is the **bytes** behind them. **Encoding** (UTF-8, hex, base64) is the rule for converting between the two. `Buffer` is Node's subclass of **`Uint8Array`**.

▶ Code: [`implementation/tut09_buffers/`](../implementation/tut09_buffers/)

```text
       CREATE                                   ENCODINGS
         \                                        /
 from(str|array|hex) ─\           utf8 / hex ────/
 alloc (zeroed) ───────\          base64(url) +33%
 allocUnsafe (dirty!) ──\         chars ≠ bytes ─/
                         ►       BUFFER         ◄
 subarray = shared view ─/        \ Uint8Array + 64 KB pool
 split multibyte chunks /          \ timingSafeEqual
 === vs equals() ──────/            \ length-prefixed framing
         /                            \
     GOTCHAS                            EXPERT
```

---

## 🟢 Basics

```text
Buffer.from('Hi Node') → <Buffer 48 69 20 4e 6f 64 65>  → [72, 105, 32, 78, 111, 100, 101]
```

### Characters ≠ bytes (UTF-8)

| Char | `.length` | Bytes |
|---|---|---|
| `A` | 1 | 1 `41` |
| `é` | 1 | 2 `c3 a9` |
| `₹` | 1 | 3 `e2 82 b9` |
| `😀` | **2** | 4 `f0 9f 98 80` |

`Buffer.byteLength('naïve ₹')` = **10**, but `.length` = **7**. Use **byteLength** for `Content-Length`, DB column limits and protocol sizes.

### Creating

| Code | Result | Note |
|---|---|---|
| `Buffer.from('abc')` | `61 62 63` | From text (UTF-8 default) |
| `Buffer.from([72,105,33])` | `Hi!` | From byte values |
| `Buffer.from('4869', 'hex')` | `Hi` | From encoded text |
| `Buffer.alloc(5)` | `00 00 00 00 00` | **Zero-filled, safe** |
| `Buffer.allocUnsafe(5)` | ?? | **Not cleared**: may hold old memory |
| `Buffer.concat([a, b])` | Joined | Combine chunks |
| `b[1] = 300` | `44` | Values wrap modulo 256 |
| `Buffer.from(42)` | `ERR_INVALID_ARG_TYPE` | Numbers are rejected |

### Encodings (`buf.toString(enc)` / `Buffer.from(str, enc)`)

| Encoding | `'Node ✓'` → | Use |
|---|---|---|
| `utf8` (default) | `Node ✓` | Text |
| `hex` | `4e6f646520e29c93` | Hashes, debugging |
| `base64` | `Tm9kZSDinJM=` | Email, JSON, `Authorization: Basic` (**+33% size**) |
| `base64url` | `Tm9kZSDinJM` | URLs, JWTs (no `+ / =`) |
| `latin1` | 1 byte = 1 char | Legacy / binary-as-string |

Web equivalents: `TextEncoder` / `TextDecoder`, `btoa` / `atob`.

---

## 🟡 Working with Bytes

### Numbers & endianness

```text
writeUInt32BE(0x12345678) → 12 34 56 78   (Big-Endian = network order)
writeUInt32LE(0x12345678) → 78 56 34 12   (Little-Endian = CPU memory order)
```

| Method family | Types |
|---|---|
| `read/write UInt8/16/32`, `Int8/16/32` + `BE`/`LE` | Integers |
| `read/write Float/Double` + `BE`/`LE` | Floats |
| `read/write BigInt64/BigUInt64` | 64-bit |

Parsing a real **PNG header**: signature `PNG` ✅, chunk `IHDR`, `readUInt32BE(16)` × `readUInt32BE(20)` = **640 × 480**.

### Compare & search

| Task | ✅ | ❌ |
|---|---|---|
| Equality | `a.equals(b)` | `a === b` (compares objects, not bytes) |
| Sort order | `Buffer.compare(a, b)` → -1/0/1 | |
| Find bytes | `indexOf('\r\n\r\n')` → `33` (end of HTTP headers), `includes()` | |
| Fill | `alloc(6).fill('ab')` → `ababab` | |
| JSON | `{"type":"Buffer","data":[104,105]}` | |

### ⚠️ `subarray` shares memory

```text
view = original.subarray(0, 2); view[0] = 'J'  →  original = "Jello" 😱
Buffer.from(original.subarray(0, 2))            →  a real COPY ✅
10-byte view of a 50 MB buffer                  →  pins all 50 MB in memory
```

`buf.slice()` is deprecated and also shares memory. Copy with `Buffer.from(view)`.

### ⚠️ Multi-byte characters split across chunks

```text
'price: ₹500' split after byte 8:
❌ chunk1.toString() + chunk2.toString() → price: ���500
✅ Buffer.concat([...]).toString()        → price: ₹500
✅ new StringDecoder('utf8').write(...)   → price: ₹500
✅ new TextDecoder().decode(c, { stream: true }) → price: ₹500
```

**Never `toString()` each chunk** from a stream, socket or request body. Concatenate first, or use a decoder (or `setEncoding('utf8')` on streams).

---

## 🔴 Expert

### Buffer = Uint8Array + a shared pool

| Fact | Demo |
|---|---|
| `Buffer instanceof Uint8Array` | `true` |
| `Buffer.poolSize` | **65536** (64 KB in Node 24; 8 KB in older versions) |
| Small `Buffer.from` / `allocUnsafe` share one pool `ArrayBuffer` | `mine.buffer === secret.buffer` → `true` |
| `allocUnsafe(40_000)` (> poolSize/2) | Own memory |
| `Buffer.alloc()` | **Never** pooled |

⚠️ **`buf.buffer` is the whole pool**: `Buffer.from(mine.buffer)` contained **`hunter2`** from another buffer 😱.
✅ Exact bytes: `buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length)`.

### Security

| Risk | Fix |
|---|---|
| `allocUnsafe` exposes old memory | Fill or overwrite every byte before reading or sending; prefer `alloc` |
| Comparing tokens/HMACs with `===` leaks **timing** | `crypto.timingSafeEqual` (equal lengths; hash both first) |
| `timingSafeEqual` with different lengths | `ERR_CRYPTO_TIMING_SAFE_EQUAL_LENGTH` |
| `Buffer.from(userInput)` with a number | Validate types (old Node allocated N bytes) |

### Binary protocols: length-prefixed framing

```text
frame = [UInt32BE length][UInt8 type][payload]
TCP delivers bytes in ANY split → keep a `pending` buffer:
  concat chunk → while (have 4 bytes && have 4 + len bytes) → slice one frame → repeat
```

```text
two frames, 37 bytes, delivered as [0,3] [3,9] [9,20] [20,37]
decoded → hello ₹
decoded → { id: 7, ok: true }
```

Real protocols built this way: WebSocket frames, gRPC, the Postgres wire protocol, Redis RESP.

### Web binary types

| Type | Convert |
|---|---|
| `Uint8Array` | `new Uint8Array(buf)` (copy) / `Buffer.from(u8.buffer, u8.byteOffset, u8.byteLength)` (no copy) |
| `Blob` / `File` | `await blob.text()`, `blob.arrayBuffer()`; `new File([...], 'data.csv')` |
| `ArrayBuffer` (from `fetch`) | `Buffer.from(await res.arrayBuffer())` |

---

## 🎯 Interview Angle

| Q | A |
|---|---|
| What is a Buffer? | Fixed-size raw bytes (a `Uint8Array` subclass) for binary data |
| Why does Node need it? | Files, sockets and crypto are bytes; strings are UTF-16 text |
| `length` vs `byteLength`? | Characters vs bytes; `'₹'` = 1 vs 3 |
| `alloc` vs `allocUnsafe`? | Zero-filled vs fast but may contain old memory |
| `subarray` / `slice`? | A view sharing memory; copy with `Buffer.from()` |
| Compare buffers? | `equals` / `compare`, never `===`; secrets → `timingSafeEqual` |
| base64 overhead? | ~33% larger |
| Endianness? | Byte order: BE (network) vs LE (CPU) |
| Garbled characters in a stream? | Multi-byte char split across chunks → concat or StringDecoder |
| Buffer pool? | Small buffers share a pre-allocated ArrayBuffer (64 KB) → don't expose `.buffer` |
| Framing? | Length prefix + a pending buffer to handle split or merged TCP chunks |
