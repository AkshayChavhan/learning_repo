// tut01 — fs/crypto/zlib/dns.lookup work runs on libuv's thread pool (default: 4 threads).
import { pbkdf2 } from 'node:crypto';

const start = Date.now();
for (let i = 1; i <= 6; i++) {
  pbkdf2('password', 'salt', 300_000, 64, 'sha512', () => {
    console.log(`hash ${i} done at ${Date.now() - start}ms`);
  });
}
