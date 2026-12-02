// .js file, package.json has NO "type" → Node tries CommonJS first…
// …but this file uses `import`, so Node re-parses it as ESM (module syntax detection).
import os from 'node:os';
console.log('ran as ESM anyway on', os.platform());
