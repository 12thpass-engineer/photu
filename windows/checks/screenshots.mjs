// Makes the pictures for the front page from the app's own pages, with example data instead of anyone's photos.
// Usage: node screenshots.mjs <folder with playwright-core> <output folder>
import { mkdir, readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import path from 'node:path';

const [tools, output] = process.argv.slice(2).map((folder) => path.resolve(folder));
const { chromium } = createRequire(path.join(tools, 'package.json'))('playwright-core');
const root = path.resolve(import.meta.dirname, '..', '..');
const files = {
  '/': 'windows/checks/ui-preview/index.html',
  '/preview/host.js': 'windows/checks/ui-preview/host.js',
  '/logo.svg': 'design/immich-logo.svg',
  '/GoogleSans.ttf': 'web/src/lib/assets/fonts/GoogleSans/GoogleSans.ttf',
};
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.ttf': 'font/ttf' };
const server = createServer(async (request, response) => {
  const { pathname } = new URL(request.url, 'http://localhost');
  const file = files[pathname] ?? `windows/ui${path.posix.normalize(pathname)}`;
  try {
    const content = await readFile(path.join(root, file));
    response.writeHead(200, { 'content-type': types[path.extname(file)] ?? 'application/octet-stream' }).end(content);
  } catch {
    response.writeHead(404).end();
  }
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const url = `http://127.0.0.1:${server.address().port}/`;
await mkdir(output, { recursive: true });

const browser = await chromium.launch({ channel: 'msedge' });
const context = await browser.newContext({ viewport: { width: 1040, height: 760 }, deviceScaleFactor: 2, colorScheme: 'dark' });
const page = await context.newPage();
page.setDefaultTimeout(20_000);
const shoot = async (name) => {
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(output, `${name}.png`) });
  console.log(name);
};
const next = () => page.getByRole('button', { name: 'Continue', exact: true }).click();

await page.goto(url);
await page.getByRole('heading', { name: 'This PC is ready' }).waitFor();
await shoot('1-check');
await next();
await page.getByRole('button', { name: 'Add a folder' }).click();
await page.getByText('12,481 photos').first().waitFor();
await page.waitForTimeout(2500);
await shoot('2-folders');
await next();
await page.getByRole('slider').waitFor();
await shoot('3-storage');
await next();
await page.getByRole('checkbox', { name: 'Encrypt with a vault' }).check();
await shoot('4-encryption');
await page.getByRole('checkbox', { name: 'Encrypt with a vault' }).uncheck();
await next();
await page.getByRole('slider', { name: 'Processor' }).waitFor();
await shoot('5-performance');

await page.goto(`${url}?at=home`);
await page.getByRole('heading', { name: 'Resource usage' }).waitFor();
await shoot('6-home');
await browser.close();
server.close();
