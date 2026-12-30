// Turns the AI features on in the assembled app, looks for photos with them, and turns them off again.
// Usage: node ai-app.mjs <app folder> <folder for its data> <photo with a face> <packed AI program>
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { mkdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { createApi, startEngine, until } from './engine-client.mjs';

const [app, work, facePhoto, aiPackage] = process.argv.slice(2).map((item) => path.resolve(item));
process.env.PHOTU_AI_PACKAGE = aiPackage;
const mediaLocation = path.join(work, 'AI library');
const admin = { name: 'Admin', email: 'admin@example.com', password: 'admin-password' };
const ok = (what) => console.log(`ok   ${what}`);

await mkdir(work, { recursive: true });
const engine = startEngine(app, path.join(work, 'AI profile'));
await engine.call('launch', {});
const { suggestedBytes } = await engine.call('describeLocation', { path: mediaLocation });
const resources = { cpuPercent: 100, memoryPercent: 80, graphicsPercent: 80, graphics: null };
await engine.call('completeSetup', { mediaLocation, storageLimitBytes: suggestedBytes, resources, folders: [], ai: { isOn: true, faces: true } });
await engine.call('start');
await engine.call('createAdmin', admin);
const { url } = await engine.call('load');
const api = createApi(url);
await api.signIn(admin);
const face = await api.upload('astronaut.png', await readFile(facePhoto));
ok('Photu can be used while the AI features download');

await until('the AI features to be ready', async () => {
  const { state } = await engine.call('getAi');
  assert.notEqual(state.phase, 'failed', state.detail);
  return state.phase === 'ready' && (await engine.call('load')).state.phase === 'ready';
}, 600).catch(async (error) => {
  console.log(await engine.call('getAi'));
  throw error;
});
ok('the download turns itself on');

const found = await until('a search by what is in the photo', async () => {
  const { assets } = await api.call('POST', '/search/smart', { body: { query: 'an astronaut in an orange suit' } });
  return assets.items.length > 0 && assets.items;
}, 300);
assert.equal(found[0].id, face.id);
ok('a photo from before is found by what is in it');
const faces = await until('a face', async () => {
  const all = await api.call('GET', `/faces?id=${face.id}`);
  return all.length > 0 && all;
}, 300);
ok(`${faces.length} face(s) found`);

await engine.call('setAi', { isOn: true, faces: false });
await until('Photu to restart', async () => (await engine.call('load')).state.phase === 'ready');
assert.ok(existsSync(path.join(mediaLocation, 'system', 'ai', 'models')), 'the models stay');
ok('finding faces can be turned off by itself');

await engine.call('setAi', { isOn: false });
assert.equal((await engine.call('load')).state.phase, 'ready');
assert.equal(existsSync(path.join(mediaLocation, 'system', 'ai')), false, 'its space is free again');
assert.equal((await api.call('GET', `/assets/${face.id}`)).id, face.id);
ok('turning the AI features off frees their space and keeps the photos');
assert.equal(await engine.quit(), 0);
process.exit(0);
