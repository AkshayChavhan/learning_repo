// Command-line arguments: raw process.argv vs util.parseArgs (built in, no yargs needed).
import { parseArgs } from 'node:util';

console.log('raw argv :', process.argv.map((a) => a.replace(/.*\//, '…/')));

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    name:    { type: 'string',  short: 'n', default: 'World' },
    port:    { type: 'string',  short: 'p', default: '3000' },
    verbose: { type: 'boolean', short: 'v', default: false },
  },
});
console.log('values   :', values);
console.log('files    :', positionals);
console.log(`Hello, ${values.name}! port=${Number(values.port)} (${typeof Number(values.port)})`);
