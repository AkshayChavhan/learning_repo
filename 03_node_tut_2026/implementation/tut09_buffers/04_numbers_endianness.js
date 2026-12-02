// Read/write NUMBERS in binary. Endianness = byte order (Big-Endian vs Little-Endian).
const b = Buffer.alloc(4);
b.writeUInt32BE(0x12345678);
console.log('UInt32 BE →', b, '(most significant byte first: network order)');
b.writeUInt32LE(0x12345678);
console.log('UInt32 LE →', b, '(least significant first: x86/ARM memory)');

// Parse a real binary format: the first 24 bytes of a PNG file
const png = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,   // signature "\x89PNG\r\n\x1a\n"
  0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,   // chunk length 13, type "IHDR"
  0x00, 0x00, 0x02, 0x80, 0x00, 0x00, 0x01, 0xe0,   // width, height (UInt32 BE)
]);
console.log('\nis PNG?  →', png.subarray(1, 4).toString('latin1') === 'PNG');
console.log('chunk    →', png.toString('latin1', 12, 16));
console.log('size     →', png.readUInt32BE(16), '×', png.readUInt32BE(20));

// Other types
const n = Buffer.alloc(8);
n.writeDoubleLE(3.14159);
console.log('\ndouble   →', n, '→', n.readDoubleLE());
n.writeBigInt64BE(2n ** 62n);
console.log('BigInt64 →', n.readBigInt64BE());
