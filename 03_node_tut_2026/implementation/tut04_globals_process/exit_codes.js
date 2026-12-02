// process.exit() stops IMMEDIATELY — pending async work is dropped.
// process.exitCode = n lets the event loop finish, then exits with n.
const mode = process.argv[2];

setTimeout(() => console.log('⏰ timer ran (async work finished)'), 100);
process.on('exit', (code) => console.log(`exit event → code ${code} (only sync code works here)`));

if (mode === 'exit')     process.exit(1);
if (mode === 'exitCode') process.exitCode = 1;
