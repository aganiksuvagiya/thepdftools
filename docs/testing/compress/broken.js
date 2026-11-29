const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs'); const crypto = require('crypto');
const { PDFDocument, PDFHexString, StandardFonts } = require('pdf-lib');
const S = process.argv[2]; const BASE = process.argv[3]; const IN = path.join(S, 'serve', 'scan'); const OUT = path.join(S, 'dl', 'growth', 'broken'); fs.mkdirSync(OUT, { recursive: true });
const put = (n, data) => fs.writeFileSync(path.join(IN, n), data);
(async () => {
  const good = fs.readFileSync(path.join(IN, 'scan3.pdf'));
  put('b_random.pdf', Buffer.concat([Buffer.from('%PDF-1.7\n'), crypto.randomBytes(300000)]));
  put('b_randomsmall.pdf', Buffer.concat([Buffer.from('%PDF-1.7\n'), crypto.randomBytes(20000)]));
  put('b_text.pdf', Buffer.from('this is only a text file\n'.repeat(12000)));
  put('b_textsmall.pdf', Buffer.from('this is only a text file\n'));
  put('b_empty.pdf', Buffer.alloc(0));
  const a = good.indexOf(Buffer.from([0xff, 0xd8, 0xff])); const z = good.indexOf(Buffer.from([0xff, 0xd9]), a); put('b_jpeg.pdf', good.subarray(a, z + 2));
  put('b_cut50.pdf', good.subarray(0, Math.floor(good.length * 0.5)));
  put('b_cut90.pdf', good.subarray(0, Math.floor(good.length * 0.9)));
  const lock = async (name, src) => { const d = await PDFDocument.load(src); const key = () => PDFHexString.of(crypto.randomBytes(32).toString('hex')); d.context.trailerInfo.Encrypt = d.context.register(d.context.obj({ Filter: 'Standard', V: 1, R: 2, O: key(), U: key(), P: -4 })); d.context.trailerInfo.ID = d.context.obj([PDFHexString.of('00112233445566778899aabbccddeeff'), PDFHexString.of('00112233445566778899aabbccddeeff')]); put(name, await d.save({ useObjectStreams: false })); };
  await lock('b_locked.pdf', good);
  const t = await PDFDocument.create(); t.addPage().drawText('Small file', { x: 50, y: 700, size: 20, font: await t.embedFont(StandardFonts.Helvetica) }); const tiny = await t.save(); put('tiny.pdf', tiny); await lock('b_lockedsmall.pdf', tiny);

  const b = await chromium.launch(); const ctx = await b.newContext({ acceptDownloads: true, viewport: { width: 1280, height: 900 } });
  await ctx.route(/googlesyndication|doubleclick|googletagmanager|google-analytics|adservice|clarity\.ms/, (r) => r.abort());
  const files = ['b_random', 'b_randomsmall', 'b_text', 'b_textsmall', 'b_empty', 'b_jpeg', 'b_cut50', 'b_cut90', 'b_locked', 'b_lockedsmall', 'scan3', 'tiny'];
  const modes = [['compress-pdf-to-100kb', 'Auto'], ['compress-pdf-to-100kb', 'Black & white'], ['pdf-compress', 'general'], ['pdf-compress', 'flatten']];
  for (const [route, mode] of modes) {
    console.log(`== ${route} (${mode})`);
    for (const file of files) {
      const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message.slice(0, 160)));
      try {
        await p.goto(`${BASE}/${route}`, { waitUntil: 'load', timeout: 60000 }); await p.waitForTimeout(1500);
        await p.locator('input[type=file]').first().setInputFiles(path.join(IN, file + '.pdf')); await p.waitForTimeout(500);
        if (mode === 'Black & white') await p.getByRole('radio', { name: mode, exact: true }).click();
        if (mode === 'flatten') await p.getByText('Convert pages to images (scanned PDFs)').click();
        await p.getByRole('button', { name: 'Compress PDF', exact: true }).click();
        await p.waitForFunction(() => document.querySelector('p.bg-red-50') || [...document.querySelectorAll('button')].some((x) => x.innerText.includes('Download Compressed PDF')) || /This PDF is already under[^]*upload it as it is|Your original file is unchanged\./.test(document.body.innerText), null, { timeout: 90000 });
        await p.waitForTimeout(200);
        const state = await p.evaluate(() => { const e = document.querySelector('p.bg-red-50'); if (e) return 'ERROR ' + e.innerText; const t = document.body.innerText; if ([...document.querySelectorAll('button')].some((x) => x.innerText.includes('Download Compressed PDF'))) return 'RESULT'; const m = t.match(/This PDF is already under \d+ KB, so it does not need compressing\./); return m ? m[0] : 'NO GAIN'; });
        const spinning = await p.getByRole('button', { name: 'Compress PDF', exact: true }).isEnabled().catch(() => false);
        console.log(file.padEnd(14), state, spinning ? '' : '(button not ready again)', errs.length ? errs : '');
        if (file === 'b_random' && mode === 'Auto') await p.locator('p.bg-red-50').screenshot({ path: path.join(OUT, 'message.png') });
        if (state === 'RESULT' && /cut/.test(file)) { const dl = p.waitForEvent('download'); await p.getByRole('button', { name: /Download Compressed PDF/ }).click(); await (await dl).saveAs(path.join(OUT, `${route.replace(/\W/g, '')}_${mode.replace(/\W/g, '')}_${file}.pdf`)); }
      } catch (e) { console.log(file.padEnd(14), 'FAILED', e.message.slice(0, 160), errs); }
      await p.close();
    }
  }
  await b.close();
})();
