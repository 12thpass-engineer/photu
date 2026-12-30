// Uses the packed AI program the way the server does: finds a photo by words, finds a face, and reads text.
// Usage: node check.mjs <AI folder> <folder for models> <photo with a face> <picture with text> <text in it>
import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';

const [folder, models, facePhoto, textPicture, expectedText] = process.argv.slice(2);
const python = path.join(folder, 'python', 'python.exe');
const SEARCH = 'ViT-B-16-SigLIP2__webli';
const FACES = 'buffalo_l';
const TEXT = 'PP-OCRv5_mobile';
const env = { ...process.env, MACHINE_LEARNING_CACHE_FOLDER: models, PYTHONUTF8: '1', PYTHONDONTWRITEBYTECODE: '1' };
const options = { cwd: folder, env, stdio: 'inherit' };
const ok = (what) => console.log(`ok   ${what}`);

let startedAt = Date.now();
execFileSync(python, ['download_models.py', SEARCH, TEXT, FACES], options);
ok(`models downloaded in ${Math.round((Date.now() - startedAt) / 1000)} seconds`);

const port = 3103;
const program = spawn(python, ['serve.py', String(port)], options);
const base = `http://127.0.0.1:${port}`;
startedAt = Date.now();
while (!(await fetch(`${base}/ping`).then((response) => response.ok, () => false))) {
  assert.ok(program.exitCode === null && Date.now() - startedAt < 90_000, 'the AI program did not start');
  await sleep(300);
}
ok(`starts in ${Math.round((Date.now() - startedAt) / 1000)} seconds`);

const predict = async (entries, { image, text }) => {
  const form = new FormData();
  form.append('entries', JSON.stringify(entries));
  if (image) {
    form.append('image', new Blob([await readFile(image)]));
  } else {
    form.append('text', text);
  }
  const from = Date.now();
  const response = await fetch(`${base}/predict`, { method: 'POST', body: form });
  const reply = await response.text();
  assert.equal(response.status, 200, reply);
  return { ...JSON.parse(reply), took: Date.now() - from };
};
const vector = (value) => (typeof value === 'string' ? JSON.parse(value) : value);
const similarity = (a, b) => {
  const dot = (x, y) => x.reduce((sum, value, index) => sum + value * y[index], 0);
  return dot(a, b) / Math.sqrt(dot(a, a) * dot(b, b));
};

const visual = { clip: { visual: { modelName: SEARCH } } };
await predict(visual, { image: facePhoto });
const seen = await predict(visual, { image: facePhoto });
const photo = vector(seen.clip);
const words = async (text) => similarity(photo, vector((await predict({ clip: { textual: { modelName: SEARCH } } }, { text })).clip));
const [person, truck] = [await words('a photo of a person'), await words('a photo of a truck')];
assert.ok(person > truck, `person ${person}, truck ${truck}`);
ok(`search tells a person from a truck, ${seen.took} ms for a photo`);

const faces = { 'facial-recognition': { detection: { modelName: FACES, options: { minScore: 0.7 } }, recognition: { modelName: FACES } } };
await predict(faces, { image: facePhoto });
const found = await predict(faces, { image: facePhoto });
assert.ok(found['facial-recognition'].length > 0, 'no face found');
ok(`finds ${found['facial-recognition'].length} face(s), ${found.took} ms for a photo`);

const reading = { ocr: { detection: { modelName: TEXT, options: { minScore: 0.5, maxResolution: 736 } }, recognition: { modelName: TEXT, options: { minScore: 0.8 } } } };
await predict(reading, { image: textPicture });
const read = await predict(reading, { image: textPicture });
assert.ok(read.ocr.text.join(' ').toLowerCase().includes(expectedText.toLowerCase()), JSON.stringify(read.ocr.text));
ok(`reads text in a picture, ${read.took} ms`);

const memory = execFileSync('powershell', ['-NoProfile', '-Command', `(Get-Process -Id ${program.pid}).PeakWorkingSet64 / 1MB`]).toString().trim();
ok(`memory at its highest: ${Math.round(Number(memory))} MB`);
program.kill();
process.exit(0);
