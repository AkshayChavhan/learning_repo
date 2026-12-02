// process = info about + control over the CURRENT running Node process.
const mb = (n) => `${(n / 1024 / 1024).toFixed(1)} MB`;
console.log('pid        :', process.pid);
console.log('platform   :', process.platform, process.arch);
console.log('node / v8  :', process.version, '/', process.versions.v8);
console.log('cwd()      :', process.cwd().replace(/.*\/node\//, '…/node/'));
console.log('uptime()   :', process.uptime().toFixed(3), 's');
const m = process.memoryUsage();
console.log('memory     : rss', mb(m.rss), '| heapUsed', mb(m.heapUsed));

const t0 = process.hrtime.bigint();               // nanosecond timer
for (let i = 0; i < 1e6; i++);
console.log('1M loop    :', Number(process.hrtime.bigint() - t0) / 1e6, 'ms');
