---
name: project-gsc-findings-2026-11
description: Search Console follow-ups (2026-11-25 to 27) and the top-tool test results; traffic numbers are not kept in this public copy
metadata:
  type: project
---

Search Console property is `sc-domain:thepdftools.site` (the user signs in themselves). Traffic and indexing numbers are left out because this repository is public; read them in Search Console.

**Indexing:** Root cause found: every page's canonical, sitemap.xml (129 URLs), robots.txt Host/Sitemap and layout metadataBase use `https://thepdftools.site` (apex) but the host 308-redirects apex -> www, and www pages canonicalise back to apex (loop). Fix = use `https://www.thepdftools.site` everywhere (120 files contain the apex URL: app/layout.tsx SITE_URL, sitemap.ts, robots.ts, lib/seo-page.ts, page.tsx JSON-LD/metadata), then resubmit the sitemap in GSC. Not applied yet (needs user's OK).

**Top-tool tests (local prod build = live code):** pdf-to-excel works (numbers saved as text), pdf-to-word works but weak (tables become plain lines, headings not bold, one paragraph per PDF line), pdf-to-ppt works (pages as images), pdf-ocr works (exact), word-counter overcounts vs Word ("9.99" = 2 words, emails split) and counts Gujarati/Hindi as 0 (ASCII-only regex in WordCounterClient.countWords), text-to-pdf turns Gujarati/Hindi into garbage (pdf-lib Helvetica; fix by canvas render + lib/ooxml/pdfPage.ts). Top tools load pdf.js/tesseract/pptxgenjs from CDNs at runtime. All 16 checked top pages return 200 in <1.3 s.

**2026-11-25 fixes done locally (pushed 2026-11-26 as 68b0bcb):** all 431 apex URLs in app/lib/components/public switched to `https://www.thepdftools.site` (canonical, og:url, sitemap 130 URLs, robots Host/Sitemap verified on a local build); word counter fixed (Word-style: tokens with a letter/number in any script, CJK per char, danda sentences; PDF test 179 -> 162 matches expected, Gujarati/Hindi counted). After deploy: submit `https://www.thepdftools.site/sitemap.xml` in GSC (old entry is the apex sitemap) and watch the Pages report. Still open: text-to-pdf Gujarati garbage, pdf-to-word quality, pdf-to-excel numbers as text, CDN deps.

**2026-11-25 later: remaining fixes done locally (pushed 2026-11-26 as 68b0bcb):** (1) pdf.js 4.0.379 + PptxGenJS 4.0.1 self-hosted in `public/vendor/` (15 clients switched from jsdelivr/esm.sh; `next.config.js` adds immutable cache headers for /vendor); tesseract.js + its core/lang data still load from jsdelivr (about 25-35 MB to self-host, skipped). (2) pdf-to-excel: new `extractTable.ts` (pdf.js emits blank-space items spanning gaps; ignore them), column alignment per table block, numbers/currency/percent saved as numeric cells. (3) text-to-pdf: `unicodePdf.ts` canvas path for non-WinAnsi text (Gujarati/Hindi/Arabic/CJK tested). (4) pdf-to-word: `pdfBlocks.ts` + `docxBuilder.ts` rebuild paragraphs, headings (Heading 1-3 styles), bullets/numbers, real tables (right-aligned numeric columns), bold/italic via pdf.js font names, page size from the PDF; OCR path unchanged (plain paragraphs). Tested with fpdf2 PDFs; images/multi-column pages are not reproduced.

**2026-11-27 re-check:** only the old non-www sitemap was listed in Search Console; the www one was never submitted (needs the user's OK or the user does it). Priority pages: PDF to Excel, PDF to Word, PPT to PDF, Compress PDF to 100KB.

**Open, found by live test 2026-11-27:** /compress-pdf-to-100kb (same engine for 200kb) ruins multi-page scans: 3 pages -> 75 KB blurry, 8 pages -> 102.7 KB, unreadable and still over target (RASTER_LADDER bottoms at scale 0.55 / q 0.3, no fine search toward the target). A Python estimate on synthetic scans: black-and-white at 100 DPI is sharp at about 18 KB per page (8 pages about 140 KB). Approved and fixed locally the same day, see [[project_compress_target_engine]]. PDF-to-Word still drops pictures.

