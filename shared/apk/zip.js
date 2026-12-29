// Just enough ZIP for APKs, for the browser and Node. Untouched files keep their compressed bytes exactly,
// and stored files are aligned the way Android wants (4 bytes; 16 KB for native libraries).

export const u16 = (b, at) => b[at] | (b[at + 1] << 8);
export const u32 = (b, at) => (u16(b, at) + u16(b, at + 2) * 0x10000);
export const le = (size, value) => {
  const out = new Uint8Array(size);
  let v = BigInt(value);
  for (let i = 0; i < size; i++) { out[i] = Number(v & 0xffn); v >>= 8n; }
  return out;
};
export function concat(parts) {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) { out.set(p, at); at += p.length; }
  return out;
}

const text = new TextDecoder();
const utf8 = new TextEncoder();

const pipe = async (bytes, stream) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());

const CRC = Uint32Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
export function crc32(bytes) {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) c = CRC[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

/** Where the end record, the file list and the APK signing block (if any) are. */
export function zipLayout(apk) {
  let eocd = apk.length - 22;
  while (eocd >= 0 && u32(apk, eocd) !== 0x06054b50) eocd--;
  if (eocd < 0) throw new Error('not a zip file');
  const count = u16(apk, eocd + 10);
  const cdSize = u32(apk, eocd + 12);
  const cdStart = u32(apk, eocd + 16);
  if (count === 0xffff || cdStart === 0xffffffff) throw new Error('zip64 is not supported');
  let filesEnd = cdStart;
  if (cdStart >= 32 && text.decode(apk.subarray(cdStart - 16, cdStart)) === 'APK Sig Block 42') {
    filesEnd = cdStart - (u32(apk, cdStart - 24) + 8);
  }
  return { eocd, count, cdSize, cdStart, filesEnd };
}

/** Every file in the zip as { name, method, crc, size, data (still compressed) }. */
export function readZip(apk) {
  const { count, cdStart } = zipLayout(apk);
  const out = [];
  let at = cdStart;
  for (let i = 0; i < count; i++) {
    if (u32(apk, at) !== 0x02014b50) throw new Error('broken zip');
    const nameLen = u16(apk, at + 28);
    const name = text.decode(apk.subarray(at + 46, at + 46 + nameLen));
    const local = u32(apk, at + 42);
    const start = local + 30 + u16(apk, local + 26) + u16(apk, local + 28);
    const compressed = u32(apk, at + 20);
    out.push({ name, method: u16(apk, at + 10), crc: u32(apk, at + 16), size: u32(apk, at + 24), data: apk.subarray(start, start + compressed) });
    at += 46 + nameLen + u16(apk, at + 30) + u16(apk, at + 32);
  }
  return out;
}

export async function content(entry) {
  if (entry.method === 0) return entry.data;
  if (entry.method !== 8) throw new Error(`unknown compression in ${entry.name}`);
  return pipe(entry.data, new DecompressionStream('deflate-raw'));
}

/** The same entry with new contents, stored or compressed as it was before. */
export async function withContent(entry, bytes) {
  const data = entry.method === 0 ? bytes : await pipe(bytes, new CompressionStream('deflate-raw'));
  return { name: entry.name, method: entry.method, crc: crc32(bytes), size: bytes.length, data };
}

export function writeZip(entries) {
  const files = [];
  const list = [];
  let offset = 0;
  for (const e of entries) {
    const name = utf8.encode(e.name);
    let pad = 0;
    if (e.method === 0) {
      const align = e.name.endsWith('.so') ? 16384 : 4;
      pad = (align - ((offset + 30 + name.length) % align)) % align;
    }
    const common = [le(2, 20), le(2, 0x800), le(2, e.method), le(2, 0), le(2, 0x21), le(4, e.crc), le(4, e.data.length), le(4, e.size), le(2, name.length)];
    const local = concat([le(4, 0x04034b50), ...common, le(2, pad), name, new Uint8Array(pad), e.data]);
    list.push(concat([le(4, 0x02014b50), le(2, 20), ...common, le(2, 0), le(2, 0), le(2, 0), le(2, 0), le(4, 0), le(4, offset), name]));
    files.push(local);
    offset += local.length;
  }
  const cd = concat(list);
  const end = concat([le(4, 0x06054b50), le(2, 0), le(2, 0), le(2, entries.length), le(2, entries.length), le(4, cd.length), le(4, offset), le(2, 0)]);
  return concat([...files, cd, end]);
}
