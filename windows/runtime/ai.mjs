// The optional AI features. Immich's AI program and its models are downloaded only when someone asks for them, into the
// folder with everything else.
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { createReadStream, createWriteStream } from 'node:fs';
import { mkdir, readFile, rename, rm, statfs, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { Readable, Transform } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { measureFolder } from './home.mjs';

const MODELS = { search: 'ViT-B-16-SigLIP2__webli', text: 'PP-OCRv5_mobile', faces: 'buffalo_l' };
// The unpacked program, the models, and the copies of them made for this processor.
const NEEDED_BYTES = 6 * 1024 ** 3;
const REPORT_EVERY_MS = 1000;

const gigabytes = (bytes) => `${(bytes / 1024 ** 3).toFixed(1)} GB`;

export class Ai {
  state = { phase: 'off', detail: '' };
  #package;
  #folder;
  #onState;
  #work;

  constructor({ app, onState }) {
    this.#package = path.join(app, 'runtime', 'ai.json');
    this.#onState = onState;
  }

  use(systemFolder) {
    this.#folder = path.join(systemFolder, 'ai');
  }

  get folder() {
    return this.#folder;
  }

  get isBusy() {
    return this.#work !== undefined;
  }

  #setState(phase, detail = '') {
    this.state = { phase, detail };
    this.#onState(this.state);
  }

  #getMarker(folder = this.#folder) {
    return path.join(folder, 'installed.json');
  }

  async #readPackage() {
    return JSON.parse(await readFile(this.#package, 'utf8'));
  }

  /** Whether everything these features need is on this PC. */
  async isReady({ faces }) {
    try {
      const { sha256 } = await this.#readPackage();
      const installed = JSON.parse(await readFile(this.#getMarker(), 'utf8'));
      return installed.sha256 === sha256 && (!faces || installed.faces);
    } catch {
      return false;
    }
  }

  /** How to run it. */
  describe(threads) {
    return {
      program: path.join(this.#folder, 'program', 'python', 'python.exe'),
      folder: path.join(this.#folder, 'program'),
      env: this.#getEnv(this.#folder, threads),
    };
  }

  #getEnv(folder, threads = 2) {
    return {
      MACHINE_LEARNING_CACHE_FOLDER: path.join(folder, 'models'),
      MACHINE_LEARNING_REQUEST_THREADS: String(threads),
      HF_HOME: path.join(folder, 'models', 'download'),
      HF_HUB_DISABLE_TELEMETRY: '1',
      HF_HUB_DISABLE_PROGRESS_BARS: '1',
      PYTHONUTF8: '1',
    };
  }

  /** Downloads what is missing. Returns false if it was cancelled or did not work, and the state says why. */
  async install({ faces, limitLeftBytes }) {
    this.cancel();
    const work = new AbortController();
    this.#work = work;
    const folder = this.#folder;
    try {
      this.#setState('downloading', 'Preparing');
      const { bavail, bsize } = await statfs(path.dirname(folder));
      const have = await measureFolder(folder);
      const needed = Math.max(0, NEEDED_BYTES - have);
      if (bavail * bsize < needed) {
        throw new Error(`The AI features need about ${gigabytes(needed)} of free space on that drive.`);
      }
      if (limitLeftBytes < needed) {
        throw new Error(`The AI features need about ${gigabytes(needed)}, which is more than your storage limit leaves. Raise the limit first.`);
      }
      const info = await this.#readPackage();
      await mkdir(folder, { recursive: true });
      await this.#installProgram(folder, info, work.signal);
      await this.#installModels(folder, faces, work.signal);
      await writeFile(this.#getMarker(folder), JSON.stringify({ sha256: info.sha256, faces }), { flush: true });
      this.#setState('ready');
      return true;
    } catch (error) {
      if (!work.signal.aborted) {
        console.error(error);
        this.#setState('failed', error.message);
      }
      return false;
    } finally {
      if (this.#work === work) {
        this.#work = undefined;
      }
    }
  }

  async #installProgram(folder, { url, sha256, bytes }, signal) {
    const program = path.join(folder, 'program');
    const mark = path.join(program, 'package.sha256');
    if ((await readFile(mark, 'utf8').catch(() => '')) === sha256) {
      return;
    }
    const file = path.join(folder, 'Photu-AI.zip');
    const unfinished = `${program}.new`;
    await rm(unfinished, { recursive: true, force: true });
    await this.#download(url, file, { sha256, bytes, signal });
    this.#setState('downloading', 'Unpacking the AI program');
    await mkdir(unfinished);
    const unpack = path.join(process.env.SystemRoot ?? 'C:\\Windows', 'System32', 'tar.exe');
    await this.#run(unpack, ['-xf', file, '-C', unfinished], { signal });
    await writeFile(path.join(unfinished, 'package.sha256'), sha256);
    await rm(program, { recursive: true, force: true });
    await rename(unfinished, program);
    await rm(file, { force: true });
  }

  async #download(url, file, { sha256, bytes, signal }) {
    const local = process.env.PHOTU_AI_PACKAGE; // the checks use the package before it is published
    let source;
    if (local) {
      source = createReadStream(local);
    } else {
      const response = await fetch(url, { signal }).catch((error) => {
        throw signal.aborted ? error : new Error('The AI features could not be downloaded. Check your internet connection, then try again.', { cause: error });
      });
      if (!response.ok) {
        throw new Error(`The AI features could not be downloaded. The website answered with error ${response.status}.`);
      }
      source = Readable.fromWeb(response.body);
    }
    const hash = createHash('sha256');
    let done = 0;
    let reportedAt = 0;
    const count = new Transform({
      transform: (chunk, _, next) => {
        hash.update(chunk);
        done += chunk.length;
        if (Date.now() - reportedAt > REPORT_EVERY_MS) {
          reportedAt = Date.now();
          this.#setState('downloading', `Downloading the AI program, ${Math.floor((done / bytes) * 100)}%`);
        }
        next(null, chunk);
      },
    });
    await pipeline(source, count, createWriteStream(file), { signal });
    if (hash.digest('hex') !== sha256) {
      await rm(file, { force: true });
      throw new Error('The download was damaged. Try again.');
    }
  }

  async #installModels(folder, faces, signal) {
    const models = path.join(folder, 'models');
    const program = path.join(folder, 'program');
    const report = async () => {
      const bytes = await measureFolder(models);
      if (!signal.aborted) {
        this.#setState('downloading', `Downloading the AI models, ${gigabytes(bytes)} so far`);
      }
    };
    await report();
    const timer = setInterval(() => void report(), 3 * REPORT_EVERY_MS);
    try {
      const names = [MODELS.search, MODELS.text, ...(faces ? [MODELS.faces] : [])];
      await this.#run(path.join(program, 'python', 'python.exe'), ['download_models.py', ...names], { cwd: program, env: { ...process.env, ...this.#getEnv(folder) }, signal });
    } catch (error) {
      throw signal.aborted ? error : new Error('The AI models could not be downloaded. Check your internet connection, then try again.', { cause: error });
    } finally {
      clearInterval(timer);
    }
  }

  async #run(file, args, options) {
    const child = spawn(file, args, { windowsHide: true, stdio: ['ignore', 'ignore', 'pipe'], ...options });
    let reason = '';
    child.stderr.on('data', (chunk) => {
      reason = (reason + chunk).slice(-4000);
    });
    const code = await new Promise((resolve, reject) => {
      child.once('error', reject);
      child.once('close', resolve);
    });
    if (code !== 0) {
      throw new Error(`${path.basename(file)} ended with ${code}. ${reason}`);
    }
  }

  cancel() {
    this.#work?.abort();
    this.#work = undefined;
  }

  /** Frees the space. What was found in the photos stays in the database. */
  async remove() {
    this.cancel();
    await rm(this.#folder, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 });
    this.#setState('off');
  }

  async refresh({ isOn, faces }) {
    if (!this.isBusy) {
      this.#setState(isOn && (await this.isReady({ faces })) ? 'ready' : 'off');
    }
  }
}
