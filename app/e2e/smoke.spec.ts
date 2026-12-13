import { expect, test } from '@playwright/test';

const ROUTES = [
  '/',
  '/cells/animal',
  '/cells/bacterial',
  '/organisms/amoeba',
  '/processes',
  '/studio',
  '/atlas',
  '/about-models',
  '/no-such-page',
];

for (const path of ROUTES) {
  test(`route ${path} renders without console errors`, async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text());
    });
    page.on('pageerror', (e) => errors.push(e.message));

    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    if (path === '/cells/animal') {
      // The lazy 3D chunk loads and a canvas appears (or the honest fallback if WebGL is missing).
      await expect(page.locator('canvas, .scene-fallback').first()).toBeVisible({ timeout: 15_000 });
    }
    expect(errors).toEqual([]);
  });
}

test('home page does not download three.js', async ({ page }) => {
  const scripts: string[] = [];
  page.on('response', (r) => {
    if (r.request().resourceType() === 'script') scripts.push(r.url());
  });
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.waitForLoadState('networkidle');
  // Only the entry chunk should load; the 3D chunk is named after the scene module.
  expect(scripts.some((s) => /CellPreviewScene/.test(s))).toBe(false);
});

test('mobile: menu opens the navigation and reaches a section', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Menu' }).click();
  await page
    .getByRole('navigation', { name: 'Main' })
    .getByRole('link', { name: /^Processes/ })
    .click();
  await expect(page.getByRole('heading', { level: 1, name: 'Processes' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Menu' })).toHaveAttribute('aria-expanded', 'false');
});
