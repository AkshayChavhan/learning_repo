// process.env: read config, validate it, convert types, fail fast.
const env = process.env.NODE_ENV ?? 'development';
const port = Number(process.env.PORT ?? 3000);

console.log('NODE_ENV :', env);
console.log('PORT     :', port, typeof port);

process.env.RETRIES = 3;                          // ⚠️ coerced to a STRING
console.log('RETRIES  :', process.env.RETRIES, typeof process.env.RETRIES);

const required = ['DATABASE_URL'];
const missing = required.filter((k) => !process.env[k]);
if (missing.length) {
  console.error(`❌ Missing env vars: ${missing.join(', ')}`);  // stderr
  process.exitCode = 1;                           // fail, but let Node finish cleanly
}
