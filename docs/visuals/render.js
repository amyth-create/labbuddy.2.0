// Renders brochure/scenes.html to docs/visuals/*.png at 2x. Run from the repository root:
//   (cd brochure && python3 -m http.server 8932 &) ; node docs/visuals/render.js
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  for (const scene of ['hood', 'coat']) {
    const p = await b.newPage({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 2 });
    const errs = [];
    p.on('pageerror', e => errs.push(String(e)));
    await p.goto(`http://127.0.0.1:8932/scenes.html?scene=${scene}`);
    await p.waitForSelector('body[data-ready="1"]', { timeout: 30000 });
    await p.evaluate(() => document.fonts.ready);
    await p.locator('#scene').screenshot({ path: `docs/visuals/labbuddy-${scene === 'hood' ? 'fume-hood' : 'lab-coat'}.png` });
    console.log(scene, errs.join(' | ') || 'no errors');
    await p.close();
  }
  await b.close();
})();
