import { expect, test, type Page } from '@playwright/test';

interface Debug {
  stats(): {
    calls: number;
    triangles: number;
    geometries: number;
    textures: number;
    programs: number;
    fps: number;
  };
  camera(): { position: number[]; target: number[] };
  setSceneMounted(mounted: boolean): void;
}
declare global {
  interface Window {
    __BIOSPHERE_DEBUG__?: Debug;
  }
}

/** Opens the animal cell with the debug hook. Returns false (and skips) where the browser has no WebGL. */
async function openWith3D(page: Page) {
  await page.goto('/cells/animal?debug=1');
  const canvas = page.locator('canvas');
  const fallback = page.getByRole('heading', { name: '3D view unavailable' });
  await expect(canvas.or(fallback).first()).toBeVisible({ timeout: 20_000 });
  if (!(await canvas.count())) {
    test.skip(true, 'No WebGL in this browser; the fallback is covered by unit tests.');
    return false;
  }
  await page.waitForFunction(() => !!window.__BIOSPHERE_DEBUG__);
  // Let the perf probe take a sample.
  await page.waitForFunction(() => window.__BIOSPHERE_DEBUG__!.stats().calls > 0, null, { timeout: 15_000 });
  return true;
}

// CI runners have no GPU: WebGL runs in software (SwiftShader), several times slower than a laptop.
const SLOW = process.env.CI ? 3 : 1;
test.describe.configure({ timeout: 40_000 * SLOW });

const dbg = <T>(page: Page, fn: (d: Debug) => T) =>
  page.evaluate(
    (src) => new Function('d', `return (${src})(d)`)(window.__BIOSPHERE_DEBUG__),
    fn.toString(),
  ) as Promise<T>;

test('journey: select mitochondria from the list, read it, clear, reset the view', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  if (!(await openWith3D(page))) return;

  const home = await dbg(page, (d) => d.camera().position);

  await page
    .getByRole('navigation', { name: 'Cell structures' })
    .getByRole('button', { name: 'Mitochondria' })
    .click();
  const article = page.getByRole('article');
  await expect(article.getByRole('heading', { level: 2, name: /Mitochondria/ })).toBeVisible();
  expect(await article.getByRole('link', { name: /opens in a new tab/ }).count()).toBeGreaterThanOrEqual(1);

  await page.keyboard.press('Escape');
  await expect(article.getByRole('heading', { level: 2, name: 'Animal cell' })).toBeVisible();

  // The camera framed the mitochondrion, so it has moved away from home. R brings it back.
  await expect
    .poll(() => dbg(page, (d) => d.camera().position), { timeout: 10_000 * SLOW })
    .not.toEqual(home);
  await page.keyboard.press('r');
  await expect
    .poll(
      async () => {
        const p = await dbg(page, (d) => d.camera().position);
        return Math.hypot(p[0] - home[0], p[1] - home[1], p[2] - home[2]);
      },
      { timeout: 8_000 * SLOW },
    )
    .toBeLessThan(0.05);

  expect(errors).toEqual([]);
});

test('arrow keys rotate only when the 3D view has focus', async ({ page }) => {
  if (!(await openWith3D(page))) return;
  const before = await dbg(page, (d) => d.camera().position);
  await page
    .getByRole('navigation', { name: 'Cell structures' })
    .getByRole('button', { name: 'Nucleus' })
    .focus();
  await page.keyboard.press('ArrowLeft');
  await page.waitForTimeout(600);
  expect(await dbg(page, (d) => d.camera().position)).toEqual(before);

  await page.locator('.cell-stage').focus();
  await page.keyboard.press('ArrowLeft');
  await expect.poll(() => dbg(page, (d) => d.camera().position)).not.toEqual(before);
});

test('clicking a structure in 3D selects it and shows its label', async ({ page }) => {
  if (!(await openWith3D(page))) return;
  // Frame the Golgi from the list, clear, then click the centre of the view, where the Golgi now sits.
  await page
    .getByRole('navigation', { name: 'Cell structures' })
    .getByRole('button', { name: 'Golgi apparatus' })
    .click();
  await page.keyboard.press('Escape');
  await page.waitForTimeout(1200);
  const box = (await page.locator('canvas').boundingBox())!;
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await expect(page.getByRole('article').getByRole('heading', { level: 2 })).not.toHaveText('Animal cell');
  await expect(page.locator('.cell-label')).toBeVisible();
});

test('scene frees its GPU geometries when unmounted (5 cycles)', async ({ page }) => {
  if (!(await openWith3D(page))) return;
  const geometries = () => dbg(page, (d) => d.stats().geometries);

  const poll = { timeout: 10_000 * SLOW };
  // Stats only refresh when a frame renders, so wait for the drop rather than a fixed delay.
  const mountedAtStart = await geometries();
  await dbg(page, (d) => d.setSceneMounted(false));
  await expect.poll(geometries, poll).toBeLessThan(mountedAtStart);
  await page.waitForTimeout(500 * SLOW);
  const baseline = await geometries();
  let mountedCount = 0;

  for (let i = 0; i < 5; i++) {
    await dbg(page, (d) => d.setSceneMounted(true));
    await expect.poll(geometries, poll).toBeGreaterThan(baseline);
    mountedCount = await geometries();
    await dbg(page, (d) => d.setSceneMounted(false));
    await expect.poll(geometries, poll).toBe(baseline);
  }
  test
    .info()
    .annotations.push({ type: 'geometries', description: `baseline ${baseline}, mounted ${mountedCount}` });
});

test('whole-cell view stays within the performance budget', async ({ page }) => {
  if (!(await openWith3D(page))) return;
  await page.waitForTimeout(1500);
  const home = await dbg(page, (d) => d.stats());
  await page.getByRole('button', { name: 'True scale' }).click();
  await page.waitForTimeout(1000);
  const trueScale = await dbg(page, (d) => d.stats());
  test.info().annotations.push({
    type: 'budget',
    description: `home ${home.calls} calls / ${home.triangles} tris; true scale ${trueScale.calls} / ${trueScale.triangles}`,
  });
  console.log(
    `[budget] home ${home.calls} calls, ${home.triangles} tris; true scale ${trueScale.calls}, ${trueScale.triangles}`,
  );
  expect(home.calls).toBeLessThanOrEqual(60);
  expect(home.triangles).toBeLessThanOrEqual(300_000);
});
