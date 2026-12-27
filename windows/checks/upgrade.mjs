// Makes a library with the version before Photu, and checks it after Photu was installed over it.
// Usage: node upgrade.mjs before|after <installed app> <folder for its data> <photo>
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { createApi, startEngine } from './engine-client.mjs';

const [step, app, work, photo] = process.argv.slice(2);
const admin = { name: 'Admin', email: 'admin@example.com', password: 'admin-password' };
const known = path.join(work, 'known.json');
const content = await readFile(photo);
const hash = (value) => createHash('sha1').update(value).digest('hex');

if (step === 'before') {
  const mediaLocation = path.join(work, 'Library');
  const engine = startEngine(app, path.join(work, 'Data'));
  const { suggestedBytes } = await engine.call('describeLocation', { path: mediaLocation });
  const resources = { cpuPercent: 50, memoryPercent: 50, graphicsPercent: 80, graphics: null };
  await engine.call('completeSetup', { mediaLocation, storageLimitBytes: suggestedBytes, resources, folders: [] });
  await engine.call('start');
  await engine.call('createAdmin', admin);
  const { url } = await engine.call('load');
  const api = createApi(url);
  await api.signIn(admin);
  const { id } = await api.upload('photo.jpg', content);
  await writeFile(known, JSON.stringify({ id, url }));
  assert.equal(await engine.quit(), 0);
  console.log('ok   the earlier version has a library with a photo');
} else {
  const { id, url } = JSON.parse(await readFile(known, 'utf8'));
  const api = createApi(url);
  await api.signIn(admin);
  assert.equal(hash(await api.call('GET', `/assets/${id}/original`, { raw: true })), hash(content));
  assert.match(await (await fetch(url)).text(), /<title>[^<]*Photu|Photu/);
  console.log('ok   the same account and photo are there after the upgrade');
}
process.exit(0);
