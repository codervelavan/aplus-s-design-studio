import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { FPS, WIDTH, HEIGHT, FRAMES, poseAtFrame } from './timing.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const url = new URL('/__teaser', process.env.SITE_URL || 'http://127.0.0.1:8001/');
const output = path.resolve('dist/assets/teaser');
const frames = fs.mkdtempSync(path.join(os.tmpdir(), 'aplus-teaser-'));
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_BIN,
  args: ['--enable-webgl','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'],
});
try {
  const page = await browser.newPage({ viewport: { width: WIDTH, height: HEIGHT } });
  await page.route(url.href, (route) => route.fulfill({ contentType: 'text/html', body: `
    <style>body{margin:0;background:#f5f2eb}canvas{display:block}
    aside{position:absolute;bottom:70px;left:80px;padding:18px 28px;color:#1a1d1a;background:#f5f2eb;font:48px Georgia}</style>
    <canvas></canvas><aside hidden>A+S Design Studio</aside>
    <script type="module">
      import {House} from '/reveal/architecture.js';
      const house = new House(document.querySelector('canvas'), {theme:'paper'});
      house.setSize(${WIDTH}, ${HEIGHT});
      window.draw = (pose, end) => {
        house.frame(pose, -1);
        document.querySelector('aside').hidden = !end;
      };
    </script>` }));
  await page.goto(url.href);
  await page.waitForFunction(() => window.draw);
  for (let frame = 0; frame < FRAMES; frame++) {
    await page.evaluate(([pose, end]) => window.draw(pose, end), [poseAtFrame(frame), frame >= FPS * 8]);
    await page.screenshot({ type: 'jpeg', quality: 93, path: path.join(frames, String(frame).padStart(3, '0') + '.jpg') });
  }
  for (const args of [
    ['-framerate', String(FPS), '-i', path.join(frames, '%03d.jpg'), '-an', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', path.join(output, 'aplus-teaser.mp4')],
    ['-i', path.join(frames, '023.jpg'), '-vf', 'scale=1280:-2', '-frames:v', '1', path.join(output, 'plan.webp')],
  ]) {
    const result = spawnSync('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', ...args], { stdio: 'inherit' });
    if (result.status !== 0) throw new Error('FFmpeg export failed');
  }
} finally {
  await browser.close();
  for (const file of fs.readdirSync(frames)) fs.unlinkSync(path.join(frames, file));
  fs.rmdirSync(frames);
}
