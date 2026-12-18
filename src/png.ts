// PNG scanlines use filter zero, RGBA8 and a single compressed stream.
// The header carries the physical pixel dimensions only.
import { crc32 } from "node:zlib";
import { deflate } from "./deflate.js";

function word(value: number) {
  const bytes = Buffer.alloc(4);
  bytes.writeUInt32BE(value);
  return bytes;
}

function chunk(type: string, bytes: Buffer) {
  const body = Buffer.concat([Buffer.from(type), bytes]);
  return Buffer.concat([word(bytes.length), body, word(crc32(body))]);
}

export function png(data: Uint8Array, width: number, height = width) {
  const stride = width * 4;
  if (data.length !== stride * height) throw new Error("Incorrect pixel count");
  const rows = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    rows.set(data.subarray(y * stride, (y + 1) * stride), y * (stride + 1) + 1);
  }
  const header = Buffer.concat([word(width), word(height), Buffer.from([8, 6, 0, 0, 0])]);
  return Buffer.concat([
    Buffer.from("89504e470d0a1a0a", "hex"),
    chunk("IHDR", header),
    chunk("IDAT", deflate(rows)),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}
