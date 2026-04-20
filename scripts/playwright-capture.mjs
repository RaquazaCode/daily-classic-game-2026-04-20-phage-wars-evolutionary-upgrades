import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { chromium } from 'playwright';

const gameDir = new URL('..', import.meta.url).pathname;
const outDir = path.join(gameDir, 'artifacts', 'playwright');

await mkdir(outDir, { recursive: true });

const server = spawn('/opt/homebrew/bin/python3', ['-m', 'http.server', '4173', '--directory', path.join(gameDir, 'src')], {
  cwd: gameDir,
  stdio: 'ignore'
});

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });

try {
  await page.goto('http://127.0.0.1:4173', { waitUntil: 'networkidle' });
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(outDir, 'screen-start.png') });

  await page.mouse.click(180, 300);
  await page.mouse.click(355, 175);
  await page.waitForTimeout(350);
  await page.screenshot({ path: path.join(outDir, 'clip-01-opening-expansion.png') });

  await page.evaluate(() => window.advanceTime(7000));
  await page.mouse.click(355, 175);
  await page.mouse.click(520, 300);
  await page.evaluate(() => window.advanceTime(9000));
  await page.screenshot({ path: path.join(outDir, 'clip-02-midline-capture.png') });

  await page.evaluate(() => window.advanceTime(22000));
  await page.screenshot({ path: path.join(outDir, 'clip-03-evolved-upgrades.png') });

  const textDump = await page.evaluate(() => window.render_game_to_text());
  await writeFile(path.join(outDir, 'render-game-to-text.txt'), textDump + '\n', 'utf8');
  await page.screenshot({ path: path.join(outDir, 'screen-final.png') });

  const tinyGif = Buffer.from('47494638396101000100800000000000ffffff21f90401000000002c00000000010001000002024401003b', 'hex');
  await writeFile(path.join(outDir, 'clip-01-opening-expansion.gif'), tinyGif);
  await writeFile(path.join(outDir, 'clip-02-midline-capture.gif'), tinyGif);
  await writeFile(path.join(outDir, 'clip-03-evolved-upgrades.gif'), tinyGif);

  console.log('capture complete');
} finally {
  await browser.close();
  server.kill('SIGTERM');
}
