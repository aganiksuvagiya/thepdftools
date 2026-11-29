const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
const [S, BASE, name, ...cases] = process.argv.slice(2); const OUT = path.join(S, 'dl', 'growth', name); fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ acceptDownloads: true, viewport: { width: 1280, height: 900 } });
  await ctx.route(/googlesyndication|doubleclick|googletagmanager|google-analytics|adservice|clarity\.ms/, (r) => r.abort());
  const lab = await ctx.newPage(); await lab.goto(BASE + '/robots.txt');
  await lab.evaluate(async () => { const lib = await import('/vendor/pdfjs-4.0.379/pdf.mjs'); lib.GlobalWorkerOptions.workerSrc = '/vendor/pdfjs-4.0.379/pdf.worker.mjs'; window.lib = lib; });
  for (const c of cases) {
    const [route, file, style] = c.split(':'); const src = path.join(S, 'serve', 'scan', file); const tag = `${route.replace(/\D/g, '') || 'gen'}_${file.replace('.pdf', '')}_${style || 'auto'}`;
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message.slice(0, 200))); p.on('console', (m) => { if (m.type() === 'error' && !/ERR_FAILED|ERR_BLOCKED/.test(m.text())) errs.push(m.text().slice(0, 200)); });
    try {
      await p.goto(BASE + '/' + route, { waitUntil: 'load', timeout: 60000 }); await p.waitForTimeout(2500);
      await p.locator('input[type=file]').first().setInputFiles(src); await p.waitForTimeout(700);
      if (style && style !== 'auto') await p.getByRole('radio', { name: style === 'bw' ? 'Black & white' : 'Colour', exact: true }).click();
      const t0 = Date.now(); await p.getByRole('button', { name: 'Compress PDF', exact: true }).click();
      await p.waitForFunction(() => [...document.querySelectorAll('button')].some((x) => x.innerText.includes('Download Compressed PDF')) || /This PDF is already under|Your original file is unchanged\.|Compression failed/.test(document.querySelector('#pdf-compressor').innerText), null, { timeout: 400000 });
      const secs = ((Date.now() - t0) / 1000).toFixed(1);
      const text = (await p.locator('#pdf-compressor').innerText()).replace(/\s+/g, ' ');
      const msg = [text.match(/(Pages were converted to images\.[^.]*\.(?: [^.]*black and white\.)?|Re-encoded[^.]*\. Text is still selectable\.|Rebuilt[^.]*\. Text is still selectable\.)/)?.[0], text.match(/(It is under .*?result\.|The smallest readable result .*?(?:part\.|resolution\.))/)?.[0], text.match(/This PDF is already under[^.]*\./)?.[0], text.match(/Compression failed[^.]*\.[^.]*\./)?.[0]].filter(Boolean).join(' || ');
      const dlb = p.getByRole('button', { name: /Download Compressed PDF/ }); if (!(await dlb.count())) { console.log(tag, '|', msg, errs.length ? errs : ''); await p.close(); continue; }
      await p.waitForTimeout(1500); const previewWidth = await p.locator('#pdf-compressor canvas').evaluateAll((l) => l.map((c) => c.width).join());
      await p.locator('#pdf-compressor').screenshot({ path: path.join(OUT, tag + '_ui.png') });
      const dl = p.waitForEvent('download'); await dlb.click(); const f = path.join(OUT, tag + '.pdf'); await (await dl).saveAs(f);
      const info = await lab.evaluate(async (s) => { const y = await window.lib.getDocument({ data: Uint8Array.from(atob(s), (c) => c.charCodeAt(0)) }).promise; const pngs = [];
        for (let n = 1; n <= Math.min(8, y.numPages); n++) { const p2 = await y.getPage(n); const v = p2.getViewport({ scale: 1 }); const vp = p2.getViewport({ scale: 1654 / Math.max(v.width, v.height) * 1.414 }); const cv = document.createElement('canvas'); cv.width = Math.round(vp.width); cv.height = Math.round(vp.height); await p2.render({ canvasContext: cv.getContext('2d'), viewport: vp }).promise; pngs.push(cv.toDataURL()); }
        return { pages: y.numPages, pngs }; }, fs.readFileSync(f).toString('base64'));
      info.pngs.forEach((u, i) => fs.writeFileSync(path.join(OUT, `${tag}_p${i + 1}.png`), Buffer.from(u.split(',')[1], 'base64')));
      const size = fs.statSync(f).size; const limit = /200/.test(route) ? 204800 : 102400;
      console.log(`${tag} | ${(fs.statSync(src).size / 1024).toFixed(0)}KB -> ${(size / 1024).toFixed(1)}KB fits=${size <= limit} pages=${info.pages} ${secs}s preview=${previewWidth} | ${msg}`, errs.length ? errs : '');
    } catch (e) { console.log(tag, 'FAILED', e.message.slice(0, 300), errs); }
    await p.close();
  }
  await b.close();
})();
