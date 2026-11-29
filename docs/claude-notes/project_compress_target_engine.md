---
name: project-compress-target-engine
description: "2026-11-27 rewrite of the 100KB/200KB PDF compressor (readable black-and-white pages); pushed as 51c738f and live-tested"
metadata:
  node_type: memory
  type: project
  originSessionId: 58156244-7d92-43f4-9c28-b388fae83ee4
  modified: 2026-11-27T10:38:09.099Z
---

2026-11-27, user asked to improve the 100KB tool. New `lib/pdf-target-compress.ts` + `app/pdf-compress/ResultPreview.tsx`; `/compress-pdf-to-100kb` and `-200kb` now search quality steps for the clearest result under the limit, with Auto / Colour / Black & white page styles, preview and honest warnings. tsc + `next build` pass, tested locally in Chromium; committed as 51c738f, pushed to main 2026-11-27 (user approved), Vercel deploy succeeded and re-tested on the live site (Chromium desktop and phone-width emulation, regenerated synthetic PDFs). The general `/pdf-compress` page behaves as before.

**Why:** the old ladder made multi-page scans unreadable (see [[project_gsc_findings_2026_11]]). Measured with macOS Vision OCR on synthetic scans, old live -> new: 3 pages/100KB 14% -> 100% of words; 8 pages/100KB 0% -> 86%; 8 pages/200KB 14% -> 99.8%.

**How to apply:** do not add speck removal to the black-and-white step (at low DPI it erases decimal points and i-dots); keep shadowed phone-photo pages in the test set (the first version turned shadows into grey blocks); score readability with OCR, not file size alone. In test scripts do not wait on result strings that also appear in the page FAQ. Untested: real phone photos, Safari/iPhone. The session scratchpad with test scripts was wiped the same day; a Playwright 1.49 copy under ~/.npm/_npx matches the cached chromium-1148, and fixtures can be drawn on a canvas and assembled with the project pdf-lib, so nothing needs downloading.

Open minor items seen on the live re-check: the compressor's raw error for damaged files was fixed the same day (DamagedPdfError), pushed as 37584b3 on 2026-11-29 and tested on the live site; `/repair-pdf` still shows the raw pdf-lib message ("reading 'Pages'", not fixed); the 200KB page can leave much of the limit unused (one test ended at 104 KB) because text pages jump from 115 DPI colour to 150 DPI black and white.
