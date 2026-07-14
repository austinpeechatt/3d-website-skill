#!/usr/bin/env node
/**
 * Capture screenshots of a scroll-video site at multiple scroll positions,
 * desktop + mobile viewports. For the 3d-website skill verification step.
 *
 * Usage:
 *   node scroll_screenshots.js <url> <outDir>
 *   node scroll_screenshots.js http://localhost:8080 demos/slug-3d/_verify
 */
const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

const url = process.argv[2];
const outDir = process.argv[3];
if (!url || !outDir) {
  console.error('Usage: node scroll_screenshots.js <url> <outDir>');
  process.exit(1);
}
fs.mkdirSync(outDir, { recursive: true });

const POSITIONS = [0, 0.2, 0.4, 0.6, 0.8, 1.0];
const VIEWPORTS = [
  { label: 'desktop', width: 1440, height: 900 },
  { label: 'mobile', width: 390, height: 844 },
];

(async () => {
  const browser = await puppeteer.launch({ headless: 'new' });
  for (const vp of VIEWPORTS) {
    const page = await browser.newPage();
    await page.setViewport({ width: vp.width, height: vp.height, deviceScaleFactor: 1 });
    await page.goto(url, { waitUntil: 'networkidle2', timeout: 60000 });
    // let loader exit + critical frames land
    await new Promise(r => setTimeout(r, 3500));

    const scrollable = await page.evaluate(
      () => document.documentElement.scrollHeight - window.innerHeight
    );

    for (const pos of POSITIONS) {
      await page.evaluate(y => window.scrollTo(0, y), Math.round(scrollable * pos));
      // let LERP catch up + overlays transition in
      await new Promise(r => setTimeout(r, 1600));
      const file = path.join(outDir, `${vp.label}-${String(Math.round(pos * 100)).padStart(3, '0')}.png`);
      await page.screenshot({ path: file });
      console.log(`saved ${file}`);
    }

    // console errors check
    await page.close();
  }
  await browser.close();
  console.log('done');
})().catch(err => { console.error(err); process.exit(1); });
