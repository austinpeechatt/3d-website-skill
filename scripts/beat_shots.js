/* Deterministic beat verification: pause the hero video at each beat's
   midpoint and screenshot — scroll screenshots alone catch layout, not
   beat timing. Usage: node beat_shots.js <url> <outDir> */
const puppeteer = require('puppeteer');

const URL = process.argv[2] || 'http://localhost:8080';
const OUT = process.argv[3] || __dirname;

const VIEWPORTS = {
  desktop: { width: 1440, height: 900 },
  mobile: { width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
};

(async () => {
  for (const [name, vp] of Object.entries(VIEWPORTS)) {
    const browser = await puppeteer.launch({
      headless: 'new',
      args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio'],
    });
    const page = await browser.newPage();
    await page.setViewport(vp);
    await page.goto(URL, { waitUntil: 'networkidle2', timeout: 60000 });

    await page
      .waitForFunction(() => {
        const v = document.getElementById('hero-video');
        return v && v.readyState >= 2;
      }, { timeout: 30000 })
      .catch(() => console.error(`[${name}] video never reached readyState 2`));

    const beats = await page.evaluate(() =>
      (window.matchMedia('(max-width: 767px)').matches ? PROFILES.mobile : PROFILES.desktop).beats
    );

    for (let i = 0; i < beats.length; i++) {
      const mid = (beats[i][0] + beats[i][1]) / 2;
      await page.evaluate(t => {
        const v = document.getElementById('hero-video');
        v.pause();
        return new Promise(res => {
          v.addEventListener('seeked', () => requestAnimationFrame(() => res()), { once: true });
          v.currentTime = t;
        });
      }, mid);
      await new Promise(r => setTimeout(r, 1100)); // let the 0.8s beat transition settle
      await page.screenshot({ path: `${OUT}/${name}-beat-${i}.png` });
      console.log(`[${name}] beat ${i} @ ${mid.toFixed(1)}s`);
    }

    // below-the-fold sections — auto-discovered from the page
    const sections = await page.evaluate(() =>
      [...document.querySelectorAll('section[id]')].map(s => '#' + s.id).filter(id => id !== '#hero')
    );
    for (const sel of sections) {
      await page.evaluate(s => document.querySelector(s).scrollIntoView(), sel);
      await new Promise(r => setTimeout(r, 1200));
      await page.screenshot({ path: `${OUT}/${name}-section-${sel.slice(1)}.png` });
    }
    await browser.close();
    console.log(`[${name}] done`);
  }
})();
