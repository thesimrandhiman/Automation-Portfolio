// downloads the apk version from src/config/app.ts and checks the sha256
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { APP } from '../src/config/app.js';

const target = resolve('apps', APP.fileName);
const sha256 = (buf: Buffer) => createHash('sha256').update(buf).digest('hex');

if (existsSync(target) && sha256(readFileSync(target)) === APP.sha256) {
  console.log(`✔ ${APP.fileName} already present and verified`);
  process.exit(0);
}

console.log(`Downloading ${APP.url}`);
const res = await fetch(APP.url);
if (!res.ok) throw new Error(`Download failed: HTTP ${res.status}`);
const buf = Buffer.from(await res.arrayBuffer());
const actual = sha256(buf);
if (actual !== APP.sha256) {
  throw new Error(`Checksum mismatch for ${APP.fileName}\n expected ${APP.sha256}\n actual   ${actual}`);
}
mkdirSync('apps', { recursive: true });
writeFileSync(target, buf);
console.log(`✔ Saved and verified ${target}`);
