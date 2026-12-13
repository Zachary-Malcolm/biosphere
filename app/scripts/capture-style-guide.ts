/**
 * Captures the do/don't screenshots for docs/specs/06_3D_STYLE_GUIDE.md.
 * Needs the app dev server (:5310) and the look-dev spike (:5300) running:
 *   npx tsx scripts/capture-style-guide.ts
 * Uses the local Microsoft Edge (no browser download).
 */
import { chromium, type Page } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const APP = process.env.APP_URL ?? 'http://localhost:5310';
const SPIKE = process.env.SPIKE_URL ?? 'http://localhost:5300';
const OUT = fileURLToPath(new URL('../../docs/specs/img/', import.meta.url));

const settle = (page: Page, ms = 2500) => page.waitForTimeout(ms);
const hideDevUi = (page: Page) =>
  page.addStyleTag({ content: '.cell-perf, .perf { display: none !important; }' });

async function shot(page: Page, name: string, selector?: string) {
  const target = selector ? page.locator(selector).first() : page;
  await target.screenshot({ path: `${OUT}${name}.png` });
  console.log(`  ✓ ${name}.png`);
}

async function main() {
  const browser = await chromium.launch({ channel: 'msedge' });
  const desktop = await browser.newPage({ viewport: { width: 1280, height: 800 } });

  // ---- DO (the product) ------------------------------------------------------------------
  await desktop.goto(`${APP}/cells/animal`);
  await desktop.locator('canvas').waitFor();
  await hideDevUi(desktop);
  await settle(desktop, 3500);
  await shot(desktop, 'do-home', '.cell-stage');

  await desktop
    .getByRole('navigation', { name: 'Cell structures' })
    .getByRole('button', { name: 'Mitochondria' })
    .click();
  await settle(desktop);
  await shot(desktop, 'do-selected-rim', '.cell-stage');

  await desktop.keyboard.press('Escape');
  await desktop.keyboard.press('r');
  await desktop.getByRole('button', { name: 'True scale' }).click();
  await settle(desktop);
  await shot(desktop, 'do-true-scale', '.cell-stage');

  const phone = await browser.newPage({ viewport: { width: 375, height: 812 } });
  await phone.goto(`${APP}/cells/animal`);
  await phone.locator('canvas').waitFor();
  await hideDevUi(phone);
  await settle(phone, 3500);
  await shot(phone, 'do-mobile-fit');

  // ---- DON'T (the spike, before its findings were applied) --------------------------------
  const spike = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  await spike.goto(SPIKE);
  await spike.locator('canvas').waitFor();
  await hideDevUi(spike);
  await settle(spike, 3500);
  await spike.getByRole('button', { name: 'All labels' }).click();
  await settle(spike, 1500);
  await shot(spike, 'dont-all-labels', '.viewport');
  await spike.getByRole('button', { name: 'All labels' }).click();

  await spike.getByRole('button', { name: 'Mitochondria' }).click();
  await settle(spike);
  await shot(spike, 'dont-emissive-selection', '.viewport');

  const spikePhone = await browser.newPage({ viewport: { width: 375, height: 812 } });
  await spikePhone.goto(SPIKE);
  await spikePhone.locator('canvas').waitFor();
  await hideDevUi(spikePhone);
  await settle(spikePhone, 3500);
  await shot(spikePhone, 'dont-portrait-crop');

  await browser.close();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
