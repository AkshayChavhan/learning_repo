// node:os — facts about the machine.
import os from 'node:os';

console.log('platform / arch     →', os.platform(), os.arch(), '| type:', os.type());
console.log('CPU cores           →', os.availableParallelism(), '(use this to size worker pools)');
console.log('memory total / free →', (os.totalmem() / 1e9).toFixed(1), 'GB /', (os.freemem() / 1e9).toFixed(1), 'GB');
console.log('tmpdir              →', os.tmpdir().length > 0 ? '(a temp folder path)' : '');
console.log('homedir             →', os.homedir() === process.env.HOME ? '(same as $HOME)' : os.homedir());
console.log('EOL                 →', JSON.stringify(os.EOL), '(\\r\\n on Windows)');
console.log('uptime              →', Math.round(os.uptime() / 3600), 'hours');
console.log('loadavg (1/5/15 min)→', os.loadavg().map((n) => n.toFixed(2)).join(' / '));
