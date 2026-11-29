---
name: project-tool-qa-all-tools
description: 2026-11-26 functional QA of all remaining tools; 7 bug groups fixed and pushed (9d6014d), plus open limits
metadata:
  node_type: memory
  type: project
  originSessionId: 58156244-7d92-43f4-9c28-b388fae83ee4
  modified: 2026-11-27T06:47:37.752Z
---

On 2026-11-26 the rest of the site's tools were tested end to end on a local production build (smoke: 94 pages, 0 problems). Fixed, pushed to main the same day as commit 9d6014d (user approved), Vercel deploy succeeded and the fixes were verified on the live site: PDF form filler (`constructor.name` is minified in prod so every field was "unknown"; was broken live), search redaction box placement, Gujarati/Hindi/₹ in invoice/resume/markdown PDFs (`lib/jspdfUnicode.ts`) and watermark/form filler (`lib/textImage.ts`), AI invoice extractor field matching, 100KB image page defaulting to Target Size, JSON→CSV nested values, resume header overlap.

**Why:** class-name checks and standard PDF fonts only fail in production / with non-Latin input, so a dev-only or English-only test misses them.

**How to apply:** test tools on `next build`, with Gujarati and ₹ input; never branch on `constructor.name`.

Later that day pdf-compress was fixed to also shrink lossless (Flate and unfiltered) gray/RGB images (`lib/pdf-compress-engine.ts` + page copy). Pushed 2026-11-27 as c402e90 (user approved), Vercel deploy succeeded, re-tested on the live site with synthetic test PDFs in Chromium only (not Safari/iPhone). It still skips palette, CMYK, 16-bit, fax/JBIG2 images and does not downscale transparency masks.

2026-11-27 the open limits were fixed and tested locally (tsc, `next build`, Chromium + macOS PDFKit), committed as ce0d961, pushed to main the same day (user approved), Vercel deploy succeeded and re-tested on the live site (Chromium + macOS PDFKit, ad/analytics requests blocked in the test browser; not Firefox/Safari/iPhone): highlight draws on the original pages (5 colours); redaction search matches across lines/pieces (`app/pdf-redaction/textSearch.ts`); image resize/rotate/watermark keep JPG/WebP; every picture-based Unicode PDF (text/HTML/Word/Excel/PPT/invoice/resume/markdown/watermark) has selectable hidden text (`lib/pdfTextLayer.ts`); Gujarati form values keep the field fillable.

**How to apply:** in the hidden text layer, vowel signs (Mn) need a width of 0.25 em: at 0 macOS PDFKit drops the following letter (pdf.js does not show it, so verify with PDFKit too); pdf.js ignores their width, so Firefox selection stops slightly short.

Still open: tesseract assets load from jsDelivr (self-hosting needs an eng language-data download plus about 15 MB per deploy; needs the user's OK); compress skips CMYK/palette/fax images; edited pdf-editor pages are flattened. Related: [[project_gsc_findings_2026_11]]
