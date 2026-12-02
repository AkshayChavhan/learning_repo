// Binary protocol: length-prefixed messages (how TCP protocols frame data).
// Frame = [4-byte length (UInt32BE)] [1-byte type] [payload bytes]
const TYPE = { TEXT: 1, JSON: 2 };

function encode(type, payload) {
  const body = Buffer.from(typeof payload === 'string' ? payload : JSON.stringify(payload));
  const frame = Buffer.alloc(5 + body.length);
  frame.writeUInt32BE(1 + body.length, 0);       // length of (type + body)
  frame.writeUInt8(type, 4);
  body.copy(frame, 5);
  return frame;
}

// A decoder must handle frames that arrive SPLIT or GLUED together (TCP is a byte stream)
function createDecoder(onMessage) {
  let pending = Buffer.alloc(0);
  return (chunk) => {
    pending = Buffer.concat([pending, chunk]);
    while (pending.length >= 4) {
      const len = pending.readUInt32BE(0);
      if (pending.length < 4 + len) break;      // wait for more bytes
      const type = pending.readUInt8(4);
      const body = pending.subarray(5, 4 + len).toString();
      onMessage(type === TYPE.JSON ? JSON.parse(body) : body);
      pending = pending.subarray(4 + len);
    }
  };
}

const stream = Buffer.concat([encode(TYPE.TEXT, 'hello ₹'), encode(TYPE.JSON, { id: 7, ok: true })]);
console.log('two frames, bytes →', stream.length, stream.subarray(0, 12), '…');

const decode = createDecoder((msg) => console.log('decoded →', msg));
// simulate TCP: deliver the bytes in awkward pieces
for (const [from, to] of [[0, 3], [3, 9], [9, 20], [20, stream.length]]) decode(stream.subarray(from, to));
