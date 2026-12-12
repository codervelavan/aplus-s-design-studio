const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const revealUrl = process.env.HOUSE_URL || new URL('../dist/reveal/index.html', import.meta.url).href;
const homeUrl = process.env.SITE_URL || new URL('../dist/index.html', import.meta.url).href;
const executablePath = process.env.CHROMIUM_BIN;
const shotsDir = process.env.HOUSE_SHOTS_DIR || '';

const browser = await chromium.launch({
  executablePath,
  args: [
    '--no-sandbox',
    '--allow-file-access-from-files',
    '--enable-webgl',
    '--use-gl=angle',
    '--use-angle=swiftshader',
    '--enable-unsafe-swiftshader',
  ],
});

const errors = [];

async function goReveal(p, v) {
  await p.evaluate((val) => {
    window.scrollTo(0, (document.querySelector('#journey').offsetHeight - document.querySelector('#stage').offsetHeight) * val);
  }, v);
  await p.waitForFunction((val) => Math.abs(Number(document.querySelector('#stage').dataset.progress) - val) < 0.004, v);
}

async function goHomeStory(p, v) {
  await p.evaluate(async (val) => {
    const j = document.querySelector('#house-journey');
    const s = document.querySelector('#house-stage');
    window.scrollTo({top:j.offsetTop + (j.offsetHeight - s.offsetHeight) * (await import('/js/landing-travel.js')).scrollAtCamera(val),behavior:'instant'});
  }, v);
  await p.waitForFunction((val) => Math.abs(Number(document.querySelector('#house-stage')?.dataset.progress) - val) < 0.0006, v);
}

async function shot(p, name) {
  if (!shotsDir) return;
  fs.mkdirSync(shotsDir, { recursive: true });
  await p.screenshot({ path: path.join(shotsDir, `${name}.png`), type: 'png' });
}

try {
  // 1. Standalone /reveal/ 3D smoke verification
  const p = await browser.newPage({ viewport: { width: 1280, height: 800 }, acceptDownloads: true });
  p.on('pageerror', (e) => errors.push(`reveal pageerror: ${e.message}`));
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(`reveal console: ${m.text().slice(0, 220)}`);
  });

  await p.goto(revealUrl);
  await p.locator('#stage[data-progress]').waitFor();
  assert.equal(await p.locator('#fallback').isVisible(), false);

  for (const [v, k] of [
    [0.038, 'void'],
    [0.174, 'build'],
    [0.315, 'entry'],
    [0.512, 'room'],
    [0.58, 'room'],
    [0.635, 'room'],
    [0.694, 'room'],
    [0.744, 'room'],
    [0.834, 'material'],
    [0.913, 'project'],
  ]) {
    await goReveal(p, v);
    assert.equal(await p.locator('#stage').getAttribute('data-part'), k);
  }
  await goReveal(p, 0.29);
  assert.equal(await p.locator('#stage').getAttribute('data-construction'), 'Architectural lighting');
  await goReveal(p, 0.124);
  assert.equal(await p.locator('#stage').getAttribute('data-construction'), 'Structural frame');
  await goReveal(p, 0.035);
  assert.equal(await p.locator('#stage').getAttribute('data-construction'), 'Blueprint');

  await goReveal(p, 0.834);
  const before = await p.locator('#world').screenshot();
  await p.getByRole('button', { name: 'Olive weave', exact: true }).click();
  await p.waitForTimeout(220);
  assert.match(await p.locator('#finish-name').innerText(), /Olive/);
  assert.ok(!before.equals(await p.locator('#world').screenshot()), 'reveal canvas pixels change on upholstery swap');

  if (await p.locator('#pin-stone').isVisible()) await p.locator('#pin-stone').click();
  else await p.getByRole('button', { name: 'Coffee table', exact: true }).click();
  const stone = await p.locator('#world').screenshot();
  await p.getByRole('button', { name: 'Verde stone', exact: true }).click();
  await p.waitForTimeout(200);
  assert.ok(!stone.equals(await p.locator('#world').screenshot()), 'reveal canvas pixels change on stone swap');

  await goReveal(p, 0.914);
  const projA = await p.locator('#world').screenshot();
  await p.getByText('Olive Pavilion', { exact: false }).click();
  await p.waitForTimeout(220);
  assert.ok(!projA.equals(await p.locator('#world').screenshot()), 'reveal project changed camera');
  await p.getByText('Night Garden', { exact: false }).click();
  await p.locator('#project-note').getByText(/private suite/).waitFor();

  const revealForm = p.locator('#consult-form');
  await revealForm.getByLabel('Your name').fill('Prototype test');
  await revealForm.getByLabel('Email').fill('prototype@example.com');
  await revealForm.getByLabel('Project type').selectOption({ label: 'Renovation' });
  await revealForm.getByLabel('Tell us about the space').fill('Review the live prototype.');
  const revealDl = p.waitForEvent('download');
  await revealForm.getByRole('button').click();
  assert.equal((await revealDl).suggestedFilename(), 'Aplus-consultation-draft.txt');
  await p.close();

  // 2. Main Editorial Website Desktop (1440x900)
  const home = await browser.newPage({ viewport: { width: 1440, height: 900 }, acceptDownloads: true });
  home.on('pageerror', (e) => errors.push(`home pageerror: ${e.message}`));
  home.on('console', (m) => {
    if (m.type() === 'error') errors.push(`home console: ${m.text().slice(0, 220)}`);
  });

  await home.goto(homeUrl);
  await home.locator('#cinema .cinema-skip').click();
  await home.locator('#house-stage[data-progress]').waitFor();
  assert.equal(await home.locator('#house-fallback').isVisible(), false);
  await shot(home, 'desktop-1440-opening');

  // Verify 7-chapter forward & backward scroll synchronization + SVG callouts + Material Atelier pixel changes
  for (const [v, part] of [
    [0.03, 'existing'],
    [0.16, 'plan'],
    [0.34, 'openings'],
    [0.512, 'room'],
    [0.825, 'material'],
    [0.885, 'lighting'],
    [0.955, 'project'],
  ]) {
    await goHomeStory(home, v);
    assert.equal(await home.locator('#house-stage').getAttribute('data-part'), part);
    if (part === 'plan' || part === 'room') await shot(home, `desktop-1440-3d-${part}`);
  }
  for (const [progress, room] of [[.512,'Living'],[.58,'Kitchen'],[.635,'Dining'],[.694,'Bedroom'],[.744,'Bath']]) {
    await goHomeStory(home, progress);
    assert.equal(await home.locator('#house-room-choices [aria-current="step"]').innerText(), room);
    assert.equal(await home.locator('#house-stage').getAttribute('data-film'), null);
  }
  // Reversible scroll back to plan
  await goHomeStory(home, 0.16);
  assert.equal(await home.locator('#house-stage').getAttribute('data-part'), 'plan');

  // Test live 3D material swaps on main editorial stage
  await goHomeStory(home, 0.825);
  await shot(home, 'desktop-1440-3d-materials');
  const homeMatBefore = await home.locator('#house-canvas').screenshot();
  await home.getByRole('button', { name: 'Olive weave', exact: true }).click();
  await home.waitForTimeout(220);
  assert.ok(!homeMatBefore.equals(await home.locator('#house-canvas').screenshot()), 'home canvas changes on sofa swap');
  await home.getByRole('button', { name: 'Coffee table', exact: true }).click();
  const homeStoneBefore = await home.locator('#house-canvas').screenshot();
  await home.getByRole('button', { name: 'Verde stone', exact: true }).click();
  await home.waitForTimeout(200);
  assert.ok(!homeStoneBefore.equals(await home.locator('#house-canvas').screenshot()), 'home canvas changes on stone swap');

  // Test Transition room studies (Film / Schematic 3D toggle & hotspot)
  const film = home.locator('#house-stage .scroll-film');
  async function sampleFilm(progress, min, max) {
    await goHomeStory(home, progress);
    await home.waitForFunction(([min, max]) => {
      const value = document.querySelector('#house-stage .scroll-film').dataset.frame;
      return value !== 'poster' && Number(value) >= min && Number(value) <= max;
    }, [min, max]);
    return film.getAttribute('data-frame');
  }
  const middle = await sampleFilm(.39, 38, 45);
  const image = await film.locator('.film-frame').getAttribute('src');
  await sampleFilm(.417, 75, 83);
  await sampleFilm(.364, 1, 9);
  assert.equal(await sampleFilm(.39, 38, 45), middle);
  assert.equal(await film.locator('.film-frame').getAttribute('src'), image);
  await home.waitForTimeout(150);
  assert.equal(await film.getAttribute('data-frame'), middle);
  await sampleFilm(.5423, 140, 150);

  // Test Enquiry / Contact form validation & draft download
  const homeForm = home.locator('#consult-form');
  await homeForm.locator('input[name="name"]').fill('Asha Rao');
  await homeForm.locator('input[name="email"]').fill('asha@example.com');
  await homeForm.locator('input[name="location"]').fill('Banjara Hills, Hyderabad');
  await homeForm.locator('select[name="type"]').selectOption({ index: 1 });
  await homeForm.locator('textarea[name="brief"]').fill('Open-plan residence with courtyard and natural stone.');
  const homeDl = home.waitForEvent('download');
  await homeForm.locator('#consult-submit').click();
  assert.equal((await homeDl).suggestedFilename(), 'Aplus-consultation-draft.txt');

  // Test Opening Discovery Prompt -> Work / Library -> Filter -> Lightbox -> Keyboard Esc -> Project Detail
  await home.evaluate(() => window.scrollTo(0, 0));
  await home.locator('.library-entry').click();
  await home.locator('#library-view').waitFor({ state: 'visible' });
  await home.locator('#library-query').fill('warm kitchen');
  await home.locator('#library-query').press('Enter');
  await home.locator('#library-count').getByText(/warm kitchen/i).waitFor();
  await shot(home, 'desktop-1440-library');

  await home.locator('#library-reset').click();
  await home.locator('[data-open-lb="0"]').click();
  await home.locator('#lightbox').waitFor({ state: 'visible' });
  await shot(home, 'desktop-1440-lightbox');
  await home.locator('#lb-next').click();
  assert.match(await home.locator('#lb-counter').innerText(), /02 \/ 07/);
  await home.keyboard.press('Escape');
  assert.equal(await home.locator('#lightbox').isVisible(), false);

  await home.locator('#library-featured-slot a').click();
  await home.locator('#project-view').waitFor({ state: 'visible' });
  await shot(home, 'desktop-1440-project-detail');

  await home.close();

  // 3. Responsive Viewport Matrix (1280x800, 768x1024, 390x844, 360x800)
  for (const [w, h, label] of [
    [1280, 800, 'desktop-1280'],
    [768, 1024, 'tablet-768'],
    [390, 844, 'mobile-390'],
    [375, 812, 'mobile-375'],
    [360, 800, 'mobile-360'],
  ]) {
    const vp = await browser.newPage({
      viewport: { width: w, height: h },
      isMobile: w < 700,
      hasTouch: w < 900,
    });
    vp.on('pageerror', (e) => errors.push(`${label} pageerror: ${e.message}`));
    await vp.goto(homeUrl, { waitUntil: 'domcontentloaded' });
    await vp.locator('#cinema:not([hidden])').waitFor();
    const overflow = await vp.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    assert.equal(overflow, false, `${label} must not horizontally overflow`);
    if (w < 680) {
      await vp.locator('#menu-toggle').click();
      assert.equal(await vp.locator('#mobile-drawer').isVisible(), true);
      await vp.locator('#drawer-close').click();
      assert.equal(await vp.locator('#mobile-drawer').isVisible(), false);
    }
    await shot(vp, `${label}-opening`);
    await vp.close();
  }

  // 4. Reduced Motion + No-WebGL Fallback Verification
  const fallbackPage = await browser.newPage({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' });
  await fallbackPage.addInitScript(() => {
    const orig = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      if (type === 'webgl' || type === 'webgl2' || type === 'experimental-webgl') return null;
      return orig.call(this, type, ...args);
    };
  });
  await fallbackPage.goto(homeUrl);
  await fallbackPage.locator('#house-fallback').waitFor({ state: 'visible' });
  await goHomeStory(fallbackPage,.16);
  await fallbackPage.waitForFunction(() => document.querySelector('#house-stage')?.dataset.part === 'plan');
  await goHomeStory(fallbackPage, .39);
  assert.equal(await fallbackPage.locator('#house-stage .scroll-film').getAttribute('data-frame'), 'poster');
  await shot(fallbackPage, 'fallback-no-webgl');
  await fallbackPage.close();

  assert.deepEqual(errors, []);
  console.log(
    'PASS full A+S editorial site & /reveal/: 7-chapter reversible 3D story, material pixel swaps, library search/lightbox, case study, enquiry draft, responsive (1440/1280/768/390/360), reduced-motion, and no-WebGL fallback'
  );
} finally {
  await browser.close();
}
