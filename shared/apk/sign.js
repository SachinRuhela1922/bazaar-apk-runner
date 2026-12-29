// Android APK Signature Scheme v2 (Android 7+), and the RSA key with its certificate. WebCrypto only,
// so the same code signs in the browser and on the server.
// https://source.android.com/docs/security/features/apksigning/v2
import { concat, le, u32, zipLayout } from './zip.js';

const RSA = { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' };
const V2_ID = 0x7109871a;
const RSA_SHA256 = 0x0103;
const MAGIC = new TextEncoder().encode('APK Sig Block 42');

const sha256 = async (b) => new Uint8Array(await crypto.subtle.digest('SHA-256', b));
const prefixed = (...parts) => { const body = concat(parts); return concat([le(4, body.length), body]); };
const b64 = (bytes) => { let s = ''; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000)); return btoa(s); };
const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

/* ----- a small self-signed X.509 certificate ----- */
const der = (tag, ...parts) => {
  const body = concat(parts);
  const size = [];
  for (let n = body.length; n > 0; n >>= 8) size.unshift(n & 0xff);
  const head = body.length < 128 ? [tag, body.length] : [tag, 0x80 | size.length, ...size];
  return concat([Uint8Array.from(head), body]);
};
const seq = (...p) => der(0x30, ...p);
const sha256WithRsa = () => seq(der(0x06, Uint8Array.from([0x2a, 0x86, 0x48, 0x86, 0xf7, 0x0d, 0x01, 0x01, 0x0b])), der(0x05));
const commonName = (cn) => seq(der(0x31, seq(der(0x06, Uint8Array.from([0x55, 0x04, 0x03])), der(0x0c, new TextEncoder().encode(cn)))));
const utcTime = (s) => der(0x17, new TextEncoder().encode(s));

/** A new signing key: { key: PKCS#8 base64, cert: DER base64 }. Android keeps updates tied to the certificate. */
export async function createSigningKey(name = 'Oryqen app') {
  const pair = await crypto.subtle.generateKey({ ...RSA, modulusLength: 2048, publicExponent: Uint8Array.from([1, 0, 1]) }, true, ['sign', 'verify']);
  const spki = new Uint8Array(await crypto.subtle.exportKey('spki', pair.publicKey));
  const serial = crypto.getRandomValues(new Uint8Array(16));
  serial[0] = (serial[0] & 0x3f) | 0x40; // positive, no leading zero
  const who = commonName(name.slice(0, 60));
  const tbs = seq(
    der(0xa0, der(0x02, Uint8Array.from([2]))), der(0x02, serial), sha256WithRsa(), who,
    seq(utcTime('260101000000Z'), der(0x18, new TextEncoder().encode('20760101000000Z'))), who, spki,
  );
  const signature = new Uint8Array(await crypto.subtle.sign(RSA, pair.privateKey, tbs));
  const cert = seq(tbs, sha256WithRsa(), der(0x03, Uint8Array.from([0]), signature));
  return { key: b64(new Uint8Array(await crypto.subtle.exportKey('pkcs8', pair.privateKey))), cert: b64(cert) };
}

// The public key as it stands inside the certificate (7th field of the signed part).
function publicKeyOf(cert) {
  const read = (at) => {
    let len = cert[at + 1];
    let head = 2;
    if (len & 0x80) { const n = len & 0x7f; len = 0; for (let i = 0; i < n; i++) len = len * 256 + cert[at + 2 + i]; head += n; }
    return { from: at, body: at + head, end: at + head + len };
  };
  let at = read(read(0).body).body;
  for (let i = 0; i < 6; i++) at = read(at).end;
  const spki = read(at);
  return cert.subarray(spki.from, spki.end);
}

/** The v2 content digest: 1 MB pieces of the files, the file list and the end record. */
async function contentDigest(sections) {
  const pieces = [];
  for (const s of sections) {
    for (let at = 0; at < s.length; at += 1 << 20) {
      const piece = s.subarray(at, at + (1 << 20));
      pieces.push(await sha256(concat([Uint8Array.of(0xa5), le(4, piece.length), piece])));
    }
  }
  return sha256(concat([Uint8Array.of(0x5a), le(4, pieces.length), ...pieces]));
}

function sections(apk) {
  const { filesEnd, cdStart, eocd } = zipLayout(apk);
  const files = apk.subarray(0, filesEnd);
  const cd = apk.subarray(cdStart, eocd);
  // for the digest the end record points at where the signing block starts
  const end = apk.slice(eocd);
  end.set(le(4, filesEnd), 16);
  return { files, cd, end };
}

/** Signs (or re-signs) an APK and returns the new bytes. `signing` = what createSigningKey() made. */
export async function signApk(apk, signing) {
  const { files, cd, end } = sections(apk);
  const cert = unb64(signing.cert);
  const spki = publicKeyOf(cert);
  const privateKey = await crypto.subtle.importKey('pkcs8', unb64(signing.key), RSA, false, ['sign']);
  const digest = await contentDigest([files, cd, end]);
  const signedData = concat([
    prefixed(prefixed(le(4, RSA_SHA256), prefixed(digest))),
    prefixed(prefixed(cert)),
    prefixed(), // no extra attributes
  ]);
  const signature = new Uint8Array(await crypto.subtle.sign(RSA, privateKey, signedData));
  const signer = concat([prefixed(signedData), prefixed(prefixed(le(4, RSA_SHA256), prefixed(signature))), prefixed(spki)]);
  const value = prefixed(prefixed(signer));
  const pair = concat([le(8, value.length + 4), le(4, V2_ID), value]);
  const size = pair.length + 8 + MAGIC.length;
  const block = concat([le(8, size), pair, le(8, size), MAGIC]);
  const newEnd = apk.slice(zipLayout(apk).eocd);
  newEnd.set(le(4, files.length + block.length), 16);
  return concat([files, block, cd, newEnd]);
}

/** Checks our own signature: true only if the file is unchanged since signApk() with this certificate. */
export async function verifyApk(apk, signing) {
  const { filesEnd, cdStart } = zipLayout(apk);
  if (filesEnd === cdStart) return false;
  const cert = unb64(signing.cert);
  let at = filesEnd + 8;
  while (at < cdStart - 24 && u32(apk, at + 8) !== V2_ID) at += 8 + u32(apk, at);
  if (at >= cdStart - 24) return false;
  const chunk = (from) => apk.subarray(from + 4, from + 4 + u32(apk, from));
  const signers = chunk(at + 12);
  const signer = signers.subarray(4, 4 + u32(signers, 0));
  const signedData = signer.subarray(4, 4 + u32(signer, 0));
  const rest = signer.subarray(4 + signedData.length);
  const signatures = rest.subarray(4, 4 + u32(rest, 0));
  const signature = signatures.subarray(12, 12 + u32(signatures, 8));
  const publicKey = await crypto.subtle.importKey('spki', publicKeyOf(cert), RSA, false, ['verify']);
  if (!(await crypto.subtle.verify(RSA, publicKey, signature, signedData))) return false;
  const { files, cd, end } = sections(apk);
  const digest = await contentDigest([files, cd, end]);
  const signedDigest = signedData.subarray(16, 16 + digest.length);
  return digest.every((x, i) => x === signedDigest[i]);
}
