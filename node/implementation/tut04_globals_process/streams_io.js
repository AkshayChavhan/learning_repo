// stdout vs stderr, and reading piped stdin.
process.stdout.write('normal output → stdout\n');
process.stderr.write('error output  → stderr\n');

if (!process.stdin.isTTY) {
  let data = '';
  for await (const chunk of process.stdin) data += chunk;
  if (data) console.log('stdin got     →', data.trim().toUpperCase());
}
