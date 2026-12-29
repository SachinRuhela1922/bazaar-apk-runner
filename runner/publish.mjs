// Signs the finished APKs with the app's own key and uploads the files to storage with the one-file links the
// editor sent. Neither step may fail the build: whatever does not happen here, the editor does itself.
import fs from 'node:fs';
import path from 'node:path';
import { signApk, verifyApk } from '../shared/apk/sign.js';

export async function publish(outDir, { put, signWith }, log = console.log) {
  for (const name of fs.readdirSync(outDir)) {
    const file = path.join(outDir, name);
    try {
      if (signWith && name.endsWith('.apk')) {
        const signed = await signApk(new Uint8Array(fs.readFileSync(file)), signWith);
        if (!(await verifyApk(signed, signWith))) throw new Error('the signature did not check out');
        fs.writeFileSync(file, signed);
      }
      const link = put?.[name];
      if (!link) continue;
      const res = await fetch(link.url, {
        method: 'PUT',
        headers: { 'content-type': link.type },
        body: fs.readFileSync(file),
        signal: AbortSignal.timeout(3 * 60 * 1000),
      });
      if (!res.ok) throw new Error(`storage said ${res.status}`);
      log(`Uploaded ${name}`);
    } catch (e) {
      // never print the message of a failed request: it can hold the upload link
      log(`Did not publish ${name} (${e.name === 'Error' ? e.message : e.name})`);
    }
  }
}
