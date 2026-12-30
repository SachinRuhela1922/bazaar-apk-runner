// Builds the APK and/or Play Store AAB for the editor on a GitHub Actions runner.
// Usage: node runner/build.mjs <payload-url> <token> <out-dir>
// The editor serves the app's data (screens, images, backend address) at <payload-url>?token=<token> once.
import { spawn } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { overlayProject } from '../backend/src/build/prepare.js';
import { publish } from './publish.mjs';

const [url, token, outDir] = process.argv.slice(2);
if (!url || !token || !outDir) throw new Error('usage: build.mjs <payload-url> <token> <out-dir>');

const ARCHS = { arm64: ['android-arm64', 'arm64-v8a'], arm: ['android-arm', 'armeabi-v7a'], x64: ['android-x64', 'x86_64'] };
const PKG = /^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$/;

let payload;
if (url.startsWith('file:')) {
  // Test hook: a payload file inside this repo (relative path only).
  const rel = url.slice(5);
  if (path.isAbsolute(rel) || rel.includes('..')) throw new Error('Bad payload path');
  payload = JSON.parse(fs.readFileSync(rel, 'utf8'));
} else {
  const res = await fetch(`${url}?token=${encodeURIComponent(token)}`);
  if (!res.ok) throw new Error(`Could not fetch the app data (HTTP ${res.status})`);
  payload = await res.json();
}
// On GitHub everything left behind is public, so an app is never built there without the key that seals it.
if (process.env.GITHUB_ACTIONS && !payload.seal && !url.startsWith('file:')) throw new Error('The editor server has to be updated first');
const { project, archs, split, format = 'apk', signing } = payload;

if (!PKG.test(project.packageName)) throw new Error('Invalid package name');
if (!Array.isArray(archs) || !archs.length || archs.some((a) => !ARCHS[a])) throw new Error('Invalid CPU types');
if (!['apk', 'aab', 'both'].includes(format)) throw new Error('Invalid build format');

const run = (cmd, args, cwd) => new Promise((resolve, reject) => {
  console.log(`$ ${cmd} ${args.join(' ')}`);
  const c = spawn(cmd, args, { cwd, stdio: 'inherit' }); // no shell: args are passed as-is
  c.on('error', reject);
  c.on('close', (code) => (code === 0 ? resolve() : reject(new Error(`${cmd} ${args[0]} failed (exit ${code})`))));
});

const work = path.resolve('work');
const appDir = path.join(work, 'app');
fs.rmSync(work, { recursive: true, force: true });
fs.mkdirSync(work, { recursive: true });

const org = project.packageName.split('.').slice(0, -1).join('.') || 'com.example';
await run('flutter', ['create', '--platforms', 'android', '--org', org, '--project-name', 'app_runtime', 'app'], work);
overlayProject(appDir, { ...project, signing }, {
  uploads: (payload.uploads || []).map((u) => ({ id: u.id, mime: u.mime, data: Buffer.from(u.data, 'base64') })),
  api: payload.api || null,
  log: () => {}, // this log is public: nothing about the app or its backend goes in it
});
await run('flutter', ['pub', 'get'], appDir);

const flags = ['--release', '--target-platform', archs.map((a) => ARCHS[a][0]).join(','), '--obfuscate', '--split-debug-info=build/symbols'];
if (project.previewer) flags.push('-t', 'lib/live_main.dart');
fs.mkdirSync(outDir, { recursive: true });
const copyOut = (from, to) => {
  const src = path.join(appDir, 'build/app/outputs', from);
  if (!fs.existsSync(src)) throw new Error(`Build finished but ${from} is missing`);
  fs.copyFileSync(src, path.join(outDir, to));
};
try {
  if (format !== 'aab') {
    await run('flutter', ['build', 'apk', ...flags, ...(split ? ['--split-per-abi'] : [])], appDir);
    if (split) for (const a of archs) copyOut(`flutter-apk/app-${ARCHS[a][1]}-release.apk`, `${a}.apk`);
    else copyOut('flutter-apk/app-release.apk', 'all.apk');
  }
  if (format !== 'apk') {
    await run('flutter', ['build', 'appbundle', ...flags], appDir);
    copyOut('bundle/release/app-release.aab', 'aab.aab');
  }
} finally {
  // The user's signing key never stays on disk.
  fs.rmSync(path.join(appDir, 'android/app/upload-keystore.jks'), { force: true });
  fs.rmSync(path.join(appDir, 'android/key.properties'), { force: true });
}
await publish(outDir, payload);
// Anyone can download a public repo's artifacts, so only the editor, which made the key, can open these.
if (payload.seal) {
  for (const name of fs.readdirSync(outDir)) {
    const file = path.join(outDir, name);
    const iv = crypto.randomBytes(12);
    const c = crypto.createCipheriv('aes-256-gcm', Buffer.from(payload.seal, 'base64'), iv);
    const body = Buffer.concat([c.update(fs.readFileSync(file)), c.final()]);
    fs.writeFileSync(file, Buffer.concat([Buffer.from('SEAL1'), iv, c.getAuthTag(), body]));
  }
}
console.log('Done:', fs.readdirSync(outDir).join(', '));
