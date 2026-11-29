---
name: project-ppt-to-pdf-rewrite
description: thepdftools.site/ppt-to-pdf rewritten to render real slides (canvas to JPEG pages in PDF); done, tested, pushed b32890a and live 2026-11-20
metadata:
  type: project
---

User said "aapdi web ma ppttopdfconverter" = our own tool `app/ppt-to-pdf` in the ThePDFTools repo (NOT a new project). The standalone site ppttopdfconverter.org is a different, fake converter (simulated; source not on this Mac) and was out of scope.

**Why:** the old `PptToPdfClient.tsx` only extracted text onto random coloured backgrounds.

**State 2026-11-20 (pushed as b32890a, page copy confirmed live):** new engine in `app/ppt-to-pdf/pptx/` (xml, theme, geometry, text, render, chart .ts), `PptToPdfClient.tsx` rewritten (options: quality default standard, slide range, notes pages, hidden slides; first-slide preview; warnings list), `page.tsx` copy/FAQ updated. tsc + `next build` clean. Tested with python-pptx decks (A shapes/bullets/table/pictures/Gujarati-Hindi/notes/group, B 16:9, C charts, D 100 slides: 9 s high / 3.7 s small, E autonumber/autofit/vertical text/ellipse pic/arrows/shadow): output visually matches, text layer searchable.

**Limits (stated in page FAQ):** no animations/video/audio, scatter/radar charts and EMF/WMF pictures become grey box/skipped, fonts not installed are substituted, Gujarati/Hindi look right but are not selectable, legacy .ppt unsupported, high quality on noisy photo decks can be large (100 slides = 55 MB). SmartArt code path (diagramDrawing part) is written but untested; no real PowerPoint-made decks were available to test (only python-pptx output).

**How to apply:** tsconfig has no `target` (ES5 default): avoid for-of on Map/Set/strings. Test harness lived in the session scratchpad (python-pptx venv, CORS server port 3199, next dev port 3100); may be gone.

**2026-11-20 later: Word to PDF rewrite (pushed as a53130a on 2026-11-21):** `app/word-to-pdf/docx/` (model, styles, parse, layout, paint) + rewritten `WordToPdfClient.tsx` + updated page copy. Real DOCX layout (styles, numbering, tables with styles, images, tabs, headers/footers with PAGE/NUMPAGES, sections incl. landscape, hyperlinks, justify, keepNext/widow). Not supported: text boxes/shapes, charts, SmartArt, footnote text, multi-column (single column), equations, legacy .doc. Shared helpers moved to `lib/ooxml/` (xml.ts, theme.ts, pdfPage.ts). `lib/ooxml/pdfPage.ts` = canvas -> PDF page: 4-bit gray / 256-colour indexed Flate with PNG Up predictor, JPEG when >256 colours (photos/gradients); ppt client uses it too (deckA 996KB -> 316-420KB; 134-page text docx 45MB -> 18MB). tsc + next build clean (first load ppt 140kB, word 135kB). Tested only with python-docx output (docA features, docBig 134 pages); no real Word-made docs.

**2026-11-21: Excel to PDF rewrite (pushed as 06e0d3c):** `app/excel-to-pdf/xlsx/` (numfmt, parse, render) + rewritten `ExcelToPdfClient.tsx` (sheet picker, quality, orientation, fit-width, gridlines; CSV with bold header + auto column widths) + page copy. XLSX styles/number+date formats/merges/col widths/row heights/wrap/overflow/borders/fills, page setup (paper, orientation, scale/fit, margins, print area, print titles, manual breaks), header/footer codes, pictures and charts (chart caches filled from cells when missing). Chart renderer moved to `lib/ooxml/chart.ts`, shared `lib/ooxml/fonts.ts` added. Not applied: conditional formatting, shapes/text boxes, rich text runs, legacy .xls. Tested with openpyxl output only (styles sheet, 22-col x 89-row sheet with print titles, 6000-row sheet = 140 pages/8.4 MB/10 s, CSV); tsc + next build clean (first load 139 kB).
