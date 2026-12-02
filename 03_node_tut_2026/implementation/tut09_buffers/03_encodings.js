// Encodings: the SAME bytes shown as different text formats.
const buf = Buffer.from('Node ✓');
for (const enc of ['utf8', 'hex', 'base64', 'base64url', 'latin1']) {
  console.log(enc.padEnd(9), '→', buf.toString(enc));
}

// Round trip
const b64 = Buffer.from('user:secret').toString('base64');
console.log('\nBasic auth header → Authorization: Basic', b64);
console.log('decoded           →', Buffer.from(b64, 'base64').toString());

// base64 makes data ~33% bigger
const data = Buffer.alloc(300);
console.log(`300 bytes → base64 ${data.toString('base64').length} chars (+33%)`);

// Web-standard equivalents (work in browsers too)
console.log('TextEncoder →', new TextEncoder().encode('✓'), '| btoa("hi") →', btoa('hi'));
