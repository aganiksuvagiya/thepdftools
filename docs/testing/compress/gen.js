// builds the test PDFs: pages drawn on a canvas in the browser, put together with pdf-lib
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const { PDFDocument, StandardFonts } = require('pdf-lib');
const OUT = process.argv[2];
fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  await p.evaluate(() => {
    let seed = 1; window.reseed = (s) => { seed = s; };
    const rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const int = (a, b) => a + Math.floor(rnd() * (b - a + 1));
    const words = 'application certificate student name address date of birth father signature examination marks total result board district taluka village school college year'.split(' ');
    const W = 1654, H = 2339;
    const sheet = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#f3f0e7'; g.fillRect(0, 0, W, H); g.textBaseline = 'top'; return [c, g]; };
    const text = (g, s, x, y, size, bold, color) => { g.font = `${bold ? 'bold ' : ''}${size}px Arial`; g.fillStyle = color || '#23232d'; g.fillText(s, x, y); };
    const portrait = (g, x, y, w, h) => { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); const bg = g.createLinearGradient(x, y, x + w, y); bg.addColorStop(0, '#aebccd'); bg.addColorStop(1, '#cddef0'); g.fillStyle = bg; g.fillRect(x, y, w, h);
      const oval = (cx, cy, rx, ry, col, a0, a1) => { g.fillStyle = col; g.beginPath(); g.ellipse(x + w * cx, y + h * cy, w * rx, h * ry, 0, a0 || 0, a1 || Math.PI * 2); g.fill(); };
      oval(0.5, 1.0, 0.4, 0.33, '#283c6e'); oval(0.5, 0.42, 0.26, 0.3, '#c8987a'); oval(0.5, 0.31, 0.28, 0.24, '#231914', Math.PI, Math.PI * 2); oval(0.38, 0.40, 0.025, 0.014, '#1e1414'); oval(0.62, 0.40, 0.025, 0.014, '#1e1414');
      g.strokeStyle = '#783232'; g.lineWidth = Math.max(3, w / 60); g.beginPath(); g.arc(x + w * 0.5, y + h * 0.50, w * 0.1, 0.3, Math.PI - 0.3); g.stroke(); g.restore(); g.strokeStyle = '#1e1e1e'; g.lineWidth = 3; g.strokeRect(x, y, w, h); };
    const finish = (c, g, shadow) => { if (shadow) { g.save(); g.globalCompositeOperation = 'multiply'; const gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#8c8c8c'); gr.addColorStop(0.6, '#ffffff'); gr.addColorStop(1, '#b4b4b4'); g.fillStyle = gr; g.fillRect(0, 0, W, H); g.restore(); }
      const img = g.getImageData(0, 0, W, H); const d = img.data; for (let i = 0; i < d.length; i += 4) { const n = (rnd() - 0.5) * 14; d[i] += n; d[i + 1] += n; d[i + 2] += n; } g.putImageData(img, 0, 0); return c.toDataURL('image/jpeg', 0.92); };
    window.cert = (n) => { const [c, g] = sheet(); const lines = []; text(g, `CERTIFICATE OF EXAMINATION - Page ${n}`, 140, 120, 46, true, '#14141e'); for (let i = 0; i < 34; i++) { const l = `${i + 1}. ` + Array.from({ length: 8 }, () => words[int(0, words.length - 1)]).join(' '); lines.push(l); text(g, l, 140, 240 + i * 52, 30); }
      for (let i = 0; i < 3; i++) text(g, 'Small print: Roll No 48213 / Seat B-1097 / Verified copy of the original document.', 140, 2050 + i * 34, 22); g.strokeStyle = '#3c3caa'; g.lineWidth = 8; g.beginPath(); g.ellipse(1300, 2080, 150, 120, 0, 0, Math.PI * 2); g.stroke(); text(g, 'SEAL', 1215, 2060, 30, false, '#3c3caa'); return { jpg: finish(c, g), lines }; };
    window.marks = (n) => { const [c, g] = sheet(); const lines = []; text(g, `STATEMENT OF MARKS - Page ${n}`, 140, 120, 44, true, '#14141e'); for (let i = 0; i < 32; i++) { const l = `Roll ${int(10000, 99999)} Date ${int(10, 28)}.${int(10, 12)}.${int(1990, 2025)} Marks ${int(10, 99)}.${int(10, 99)} Fee ${int(1, 9)},${int(100, 999)}.${int(10, 99)}`; lines.push(l); text(g, l, 140, 260 + i * 56, 28); } return { jpg: finish(c, g), lines }; };
    window.form = (n, photo, shadow) => { const [c, g] = sheet(); const lines = []; text(g, `ADMISSION FORM - Page ${n}`, 140, 120, 44, true, '#14141e'); for (let i = 0; i < 30; i++) { const l = `${i + 1}. ` + Array.from({ length: 7 }, () => words[int(0, words.length - 1)]).join(' '); lines.push(l); text(g, l, 140, 520 + i * 48, 30); }
      if (photo) portrait(g, 1180, 90, 330, 420); g.strokeStyle = '#1928a0'; g.lineWidth = 5; g.beginPath(); for (let i = 0; i < 55; i++) { const x = 950 + i * 9, y = 2100 + 38 * Math.sin(i / 3.1) + int(-9, 9); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); text(g, 'Signature of applicant', 950, 2170, 30); return { jpg: finish(c, g, shadow), lines }; };
    window.photoPage = () => { const [c, g] = sheet(); g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); const gr = g.createLinearGradient(0, 100, W, 1200); gr.addColorStop(0, '#1a0f90'); gr.addColorStop(0.5, '#808890'); gr.addColorStop(1, '#e8f090'); g.fillStyle = gr; g.fillRect(0, 100, W, 1100); g.fillStyle = '#fff'; g.beginPath(); g.arc(827, 650, 270, 0, 7); g.fill(); portrait(g, 380, 1200, 900, 1100); return { jpg: finish(c, g), lines: [] }; };
  });
  const build = async (name, calls) => { const doc = await PDFDocument.create(); const truth = []; await p.evaluate((s) => window.reseed(s), name.split('').reduce((a, c) => a * 31 + c.charCodeAt(0), 7) | 0);
    for (const [fn, ...args] of calls) { const r = await p.evaluate(([fn, args]) => window[fn](...args), [fn, args]); const img = await doc.embedJpg(Buffer.from(r.jpg.split(',')[1], 'base64')); doc.addPage([595.44, 841.68]).drawImage(img, { x: 0, y: 0, width: 595.44, height: 841.68 }); truth.push(r.lines); }
    fs.writeFileSync(path.join(OUT, name + '.pdf'), await doc.save()); fs.writeFileSync(path.join(OUT, name + '.json'), JSON.stringify(truth)); console.log(name, (fs.statSync(path.join(OUT, name + '.pdf')).size / 1024).toFixed(0) + 'KB'); };
  const times = (n, f) => Array.from({ length: n }, (_, i) => f(i + 1));
  for (const n of [1, 3, 8, 20]) await build('scan' + n, times(n, (i) => ['cert', i]));
  for (const n of [3, 8]) await build('num' + n, times(n, (i) => ['marks', i]));
  await build('mixed', [['form', 1, true, false], ['photoPage'], ['form', 3, true, true], ['form', 4, false, false]]);
  await build('phone5', times(5, (i) => ['form', i, false, true]));
  await build('formphoto', [['form', 1, true, false], ['form', 2, false, false]]);
  const t = await PDFDocument.create(); const f = await t.embedFont(StandardFonts.Helvetica); for (let n = 0; n < 60; n++) { const pg = t.addPage([595, 842]); for (let i = 0; i < 60; i++) pg.drawText(Array.from({ length: 14 }, (_, k) => String(100000 + ((n * 7919 + i * 104729 + k * 1299709) % 899999))).join(' '), { x: 30, y: 810 - i * 13, size: 8, font: f }); } fs.writeFileSync(path.join(OUT, 'text60.pdf'), await t.save({ useObjectStreams: false })); console.log('text60', (fs.statSync(path.join(OUT, 'text60.pdf')).size / 1024).toFixed(0) + 'KB');
  await b.close();
})();
