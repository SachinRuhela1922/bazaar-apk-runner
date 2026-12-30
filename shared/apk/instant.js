// Instant APK: the ready-made base APK with this app's screens, name and package, signed with its own key.
// Runs in the browser. The result is opened again and checked; any doubt throws, and the caller then
// uses the normal build.
import { u16, u32, le, concat, readZip, writeZip, content, withContent } from './zip.js';
import { signApk, verifyApk } from './sign.js';

export const BASE_PACKAGE = 'com.oryqen.instantbase';
export const BASE_LABEL = 'ORYQENBASE';
const APP_JSON = 'assets/flutter_assets/assets/app.json';
const MANIFEST = 'AndroidManifest.xml';
const OLD_SIGNATURE = /^META-INF\/(MANIFEST\.MF|[^/]+\.(SF|RSA|DSA|EC))$/;

/** The string table of Android's binary XML, and a way to write it back with some strings changed. */
export function xmlStrings(xml) {
  const pool = 8;
  if (u16(xml, pool) !== 1) throw new Error('no string table');
  const size = u32(xml, pool + 4);
  const count = u32(xml, pool + 8);
  if (u32(xml, pool + 12)) throw new Error('styled strings are not handled');
  const isUtf8 = !!(u32(xml, pool + 16) & 0x100);
  const start = pool + u32(xml, pool + 20);
  const length = (at, wide) => { // [length, bytes used]
    if (wide) { const a = u16(xml, at); return a & 0x8000 ? [((a & 0x7fff) << 16) | u16(xml, at + 2), 4] : [a, 2]; }
    const a = xml[at];
    return a & 0x80 ? [((a & 0x7f) << 8) | xml[at + 1], 2] : [a, 1];
  };
  const utf16 = new TextDecoder('utf-16le');
  const utf8 = new TextDecoder();
  const strings = Array.from({ length: count }, (_, i) => {
    let at = start + u32(xml, pool + 28 + i * 4);
    if (!isUtf8) { const [n, used] = length(at, true); return utf16.decode(xml.subarray(at + used, at + used + n * 2)); }
    at += length(at, false)[1];
    const [n, used] = length(at, false);
    return utf8.decode(xml.subarray(at + used, at + used + n));
  });

  const encode = (s) => {
    if (!isUtf8) {
      const chars = concat(Array.from({ length: s.length }, (_, i) => le(2, s.charCodeAt(i))));
      return concat([le(2, s.length), chars, new Uint8Array(2)]);
    }
    const bytes = new TextEncoder().encode(s);
    const l = (n) => (n > 127 ? [0x80 | (n >> 8), n & 0xff] : [n]);
    return concat([Uint8Array.from([...l(s.length), ...l(bytes.length)]), bytes, new Uint8Array(1)]);
  };
  const write = (list) => {
    const parts = list.map(encode);
    let off = 0;
    const offsets = concat(parts.map((p) => { const at = le(4, off); off += p.length; return at; }));
    const data = concat([...parts, new Uint8Array((4 - (off % 4)) % 4)]);
    const head = xml.slice(pool, pool + 28);
    head.set(le(4, 28 + offsets.length + data.length), 4);
    head.set(le(4, 28 + offsets.length), 20);
    const out = concat([xml.subarray(0, 8), head, offsets, data, xml.subarray(pool + size)]);
    out.set(le(4, out.length), 4);
    return out;
  };
  return { strings, write };
}

// The package and the names made from it change; the Java class (com.oryqen.app_runtime.MainActivity) stays.
const renamed = (s, pkg, name) => {
  if (s === BASE_LABEL) return name;
  if (s === BASE_PACKAGE || s.startsWith(`${BASE_PACKAGE}.`)) return pkg + s.slice(BASE_PACKAGE.length);
  return s;
};

const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);

/**
 * @param base    the base APK bytes
 * @param target  { packageName, name, app } where app is what goes into assets/app.json
 * @param signing { key, cert } of this project
 */
export async function makeInstantApk(base, { packageName, name, app }, signing) {
  if (!/^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$/.test(packageName) || packageName.startsWith(BASE_PACKAGE)) throw new Error('bad package name');
  if (!name.trim() || name === BASE_LABEL || name.startsWith(BASE_PACKAGE) || name.length > 100) throw new Error('bad app name');
  const json = new TextEncoder().encode(JSON.stringify(app));
  const entries = readZip(base).filter((e) => !OLD_SIGNATURE.test(e.name));
  const find = (n) => entries.findIndex((e) => e.name === n);
  const at = { json: find(APP_JSON), manifest: find(MANIFEST) };
  if (at.json < 0 || at.manifest < 0) throw new Error('the base APK is incomplete');

  const manifest = xmlStrings(await content(entries[at.manifest]));
  if (!manifest.strings.includes(BASE_LABEL) || !manifest.strings.includes(BASE_PACKAGE)) throw new Error('this is not the base APK');
  const next = manifest.strings.map((s) => renamed(s, packageName, name));
  const changed = [...entries];
  changed[at.json] = await withContent(entries[at.json], json);
  changed[at.manifest] = await withContent(entries[at.manifest], manifest.write(next));
  const apk = await signApk(writeZip(changed), signing);

  // Check the finished file, not the steps that made it.
  if (!(await verifyApk(apk, signing))) throw new Error('the signature does not check out');
  const made = readZip(apk);
  if (made.length !== entries.length) throw new Error('a file went missing');
  for (let i = 0; i < made.length; i++) {
    if (made[i].name !== entries[i].name) throw new Error('the files are out of order');
    if (i !== at.json && i !== at.manifest && !same(made[i].data, entries[i].data)) throw new Error(`changed by mistake: ${made[i].name}`);
  }
  if (!same(await content(made[at.json]), json)) throw new Error('the screens are not what was asked for');
  const check = xmlStrings(await content(made[at.manifest])).strings;
  if (!same(check, next) || !check.includes(packageName) || !check.includes(name)) throw new Error('the name or package is wrong');
  if (check.some((s) => s === BASE_LABEL || s.startsWith(BASE_PACKAGE))) throw new Error('the base name was left behind');
  return apk;
}

/** The base APK for one CPU type: the other native libraries are left out, which makes it much smaller. */
export function onlyAbi(apk, abi) {
  const entries = readZip(apk).filter((e) => !OLD_SIGNATURE.test(e.name) && (!e.name.startsWith('lib/') || e.name.startsWith(`lib/${abi}/`)));
  if (!entries.some((e) => e.name === `lib/${abi}/libapp.so`)) throw new Error(`the base APK has no ${abi} code`);
  return writeZip(entries);
}
