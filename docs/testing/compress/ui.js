const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
const [S, BASE] = process.argv.slice(2); const OUT = path.join(S, 'dl', 'growth', 'ui_live'); const IN = path.join(S, 'serve', 'scan'); fs.mkdirSync(OUT, { recursive: true });
const block = (c) => c.route(/googlesyndication|doubleclick|googletagmanager|google-analytics|adservice|clarity\.ms/, (r) => r.abort());
const done = (p) => p.waitForFunction(() => [...document.querySelectorAll('button')].some((b) => b.innerText.includes('Download Compressed PDF')), null, { timeout: 300000 });
const shot = (p) => p.locator('#pdf-compressor canvas').first().evaluate((c) => { if (!c.width) return null; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let h = 0, dark = 0; for (let i = 0; i < d.length; i += 4 * 97) { h = (h * 31 + d[i]) >>> 0; if (d[i] < 120) dark++; } return { h, dark, css: Math.round(c.getBoundingClientRect().width) }; });
(async () => {
  const b = await chromium.launch();
  for (const [name, vp, mobile] of [['desktop', { width: 1280, height: 900 }, false], ['mobile', { width: 375, height: 812 }, true]]) {
    const ctx = await b.newContext({ acceptDownloads: true, viewport: vp, isMobile: mobile, hasTouch: mobile }); await block(ctx);
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message.slice(0, 200)));
    await p.goto(BASE + '/compress-pdf-to-100kb', { waitUntil: 'load' }); await p.waitForTimeout(2500);
    await p.locator('input[type=file]').first().setInputFiles(path.join(IN, 'mixed.pdf')); await p.waitForTimeout(700);
    console.log(name, 'styles', await p.getByRole('radio').allInnerTexts(), 'old slider', await p.locator('#pdf-compressor input[type=range]').count());
    await p.getByRole('button', { name: 'Compress PDF', exact: true }).click(); await done(p); await p.waitForTimeout(2500);
    const one = await shot(p); await p.getByRole('button', { name: 'Next' }).click(); await p.waitForTimeout(1500); const two = await shot(p);
    await p.getByRole('button', { name: 'Previous' }).click(); await p.waitForTimeout(1500); const back = await shot(p);
    await p.getByRole('button', { name: 'Zoom in' }).click(); await p.waitForTimeout(300); const zoom = await shot(p);
    console.log(name, 'preview drawn', one.dark > 100, 'next changes', one.h !== two.h, 'back same', one.h === back.h, 'width', one.css, '->', zoom.css, 'sideways scroll', await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth));
    await p.locator('#pdf-compressor').screenshot({ path: path.join(OUT, name + '.png') });
    await p.getByRole('radio', { name: 'Black & white', exact: true }).click(); await p.waitForTimeout(300);
    console.log(name, 'result cleared on style change', (await p.getByRole('button', { name: /Download Compressed PDF/ }).count()) === 0, 'errors', errs); await ctx.close();
  }
  const ctx = await b.newContext({ acceptDownloads: true }); await block(ctx);
  for (const [file, flatten] of [['scan3.pdf', false], ['scan3.pdf', true]]) {
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message.slice(0, 200)));
    await p.goto(BASE + '/pdf-compress', { waitUntil: 'load' }); await p.waitForTimeout(2500); await p.locator('input[type=file]').first().setInputFiles(path.join(IN, file)); await p.waitForTimeout(700);
    if (flatten) await p.getByText('Convert pages to images (scanned PDFs)').click();
    await p.getByRole('button', { name: 'Compress PDF', exact: true }).click(); await done(p);
    const dl = p.waitForEvent('download'); await p.getByRole('button', { name: /Download Compressed PDF/ }).click(); const f = path.join(OUT, `gen_${flatten ? 'flat_' : ''}${file}`); await (await dl).saveAs(f);
    console.log('general', file, 'flatten', flatten, (fs.statSync(f).size / 1024).toFixed(1) + 'KB', 'slider', await p.locator('input[type=range]').count(), 'style buttons', await p.getByRole('radio').count(), errs); await p.close();
  }
  await b.close();
})();
