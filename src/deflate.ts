// Single fixed-Huffman block with a one-candidate sliding dictionary.
// Explicit match selection keeps the zlib stream independent of native encoders.
function reverse(value: number, count: number) {
  let result = 0;
  while (count-- > 0) {
    result = (result << 1) | (value & 1);
    value >>>= 1;
  }
  return result;
}

const alphabet = Array.from({ length: 288 }, (_, n) => {
  const bits = n < 144 ? 8 : n < 256 ? 9 : n < 280 ? 7 : 8;
  const code = n < 144 ? n + 48 : n < 256 ? n + 256 : n < 280 ? n - 256 : n - 88;
  return { bits, value: reverse(code, bits) };
});

const lengths = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31,
  35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258];
const distances = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129,
  193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577];

class Writer {
  private offset = 2;
  private pending = 0;
  private count = 0;
  private bytes: Buffer;

  constructor(size: number) {
    this.bytes = Buffer.alloc(16 + Math.ceil(size * 9 / 8));
    this.bytes.writeUInt16BE(0x7801);
    this.write(3, 3);
  }

  write(value: number, bits: number) {
    this.pending |= value << this.count;
    this.count += bits;
    while (this.count >= 8) {
      this.bytes[this.offset++] = this.pending & 255;
      this.pending >>>= 8;
      this.count -= 8;
    }
  }

  symbol(n: number) {
    const code = alphabet[n]!;
    this.write(code.value, code.bits);
  }

  match(length: number, distance: number) {
    let l = 0;
    while (length >= lengths[l + 1]!) l++;
    this.symbol(257 + l);
    if (l !== 28) this.write(length - lengths[l]!, Math.max(0, (l >> 2) - 1));
    let d = 0;
    while (distance >= distances[d + 1]!) d++;
    this.write(reverse(d, 5), 5);
    this.write(distance - distances[d]!, Math.max(0, (d >> 1) - 1));
  }

  finish(a: number, b: number) {
    this.symbol(256);
    this.write(0, 7);
    this.bytes.writeUInt16BE(b, this.offset);
    this.bytes.writeUInt16BE(a, this.offset + 2);
    return this.bytes.subarray(0, this.offset + 4);
  }
}

export function deflate(data: Buffer) {
  const stream = new Writer(data.length);
  const last = new Int32Array(65536).fill(-1);
  let a = 1;
  let b = 0;
  for (let i = 0; i < data.length;) {
    const word = i + 4 <= data.length ? data.readUInt32LE(i) : 0;
    const hash = Math.imul(word, 0x9e3779b1) >>> 16;
    const previous = last[hash]!;
    last[hash] = i;
    let length = 0;
    if (previous >= 0 && i - previous <= 32768) {
      const limit = Math.min(258, data.length - i);
      while (length < limit && data[previous + length] === data[i + length]) length++;
    }
    if (length >= 4) stream.match(length, i - previous);
    else {
      stream.symbol(data[i]!);
      length = 1;
    }
    for (const end = i + length; i < end; i++) {
      a = (a + data[i]!) % 65521;
      b = (b + a) % 65521;
    }
  }
  return stream.finish(a, b);
}
