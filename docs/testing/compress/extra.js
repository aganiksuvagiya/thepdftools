const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs'); const crypto = require('crypto');
const { PDFDocument, StandardFonts } = require('pdf-lib');
const S = process.argv[2]; const BASE = 'https://www.thepdftools.site'; const IN = path.join(S, 'serve', 'scan');
(async () => {
  const d = await PDFDocument.create(); d.addPage().drawText('Small file', { x: 50, y: 700, size: 20, font: await d.embedFont(StandardFonts.Helvetica) }); fs.writeFileSync(path.join(IN, 'tiny.pdf'), await d.save());
  fs.writeFileSync(path.join(IN, 'broken.pdf'), Buffer.concat([Buffer.from('%PDF-1.7\n'), crypto.randomBytes(300000)]));
  const b = await chromium.launch(); const ctx = await b.newContext({ acceptDownloads: true, viewport: { width: 1280, height: 900 } });
  await ctx.route(/googlesyndication|doubleclick|googletagmanager|google-analytics|adservice|clarity\.ms/, (r) => r.abort());
  for (const [route, file] of [['compress-pdf-to-100kb', 'tiny.pdf'], ['compress-pdf-to-200kb', 'tiny.pdf'], ['compress-pdf-to-100kb', 'broken.pdf'], ['compress-pdf-for-govt-exam', 'scan3.pdf'], ['reduce-pdf-size-online-free', 'scan3.pdf'], ['compress-pdf-to-200kb', 'mixed.pdf']]) {
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message.slice(0, 160)));
    try {
      await p.goto(`${BASE}/${route}`, { waitUntil: 'load', timeout: 60000 }); await p.waitForTimeout(2500);
      await p.locator('input[type=file]').first().setInputFiles(path.join(IN, file)); await p.waitForTimeout(700);
      await p.getByRole('button', { name: 'Compress PDF', exact: true }).click();
      await p.waitForFunction(() => [...document.querySelectorAll('button')].some((x) => x.innerText.includes('Download Compressed PDF')) || /This PDF is already under|Your original file is unchanged\.|Compression failed/.test(document.querySelector('#pdf-compressor').innerText), null, { timeout: 120000 });
      const text = (await p.locator('#pdf-compressor').innerText()).replace(/\s+/g, ' ');
      const msg = text.match(/(This PDF is already under[^.]*\.|Compression failed.{0,90}|No smaller version could be made\.|Pages were converted to images\.[^.]*\.|Re-encoded[^.]*\.|Rebuilt[^.]*\.)/)?.[0] || '';
      let got = ''; const dl = p.getByRole('button', { name: /Download Compressed PDF/ });
      if (await dl.count()) { const w = p.waitForEvent('download'); await dl.click(); const f = path.join(S, 'dl', 'growth', `extra_${route}_${file}`); await (await w).saveAs(f); const out = await PDFDocument.load(fs.readFileSync(f)); got = `downloaded ${(fs.statSync(f).size / 1024).toFixed(1)}KB, ${out.getPageCount()} pages`; }
      console.log(route, file, '|', msg, '|', got || 'no download', errs.length ? errs : '');
    } catch (e) { console.log(route, file, 'FAILED', e.message.slice(0, 200)); }
    await p.close();
  }
  await b.close();
})();
