---
name: pdf-editor-qa-findings-2026-11-14
description: "pdf-editor (PdfEditorClient.tsx) bugs: everything through 43efa8f pushed; 2026-11-17 the 5 remaining limits (page delete undo, New confirm, edit thumbnails, image panel, text colour) + lazy-page bug fixed, pushed 4ef6f3a and live"
metadata:
  node_type: memory
  type: project
  originSessionId: 58156244-7d92-43f4-9c28-b388fae83ee4
  modified: 2026-11-16T11:45:28.279Z
---

`/pdf-editor` = fabric.js canvas over pdf.js-rendered pages (RENDER_SCALE 1.5 px per pt), saved with pdf-lib. User flagged the pt font size as the biggest issue.

**Committed and pushed (d284f45):** page size export (pg.width / pg.scale), pt-based font controls (`PtInput`, `pxToPt/ptToPx`), size/bold/italic-only edits count as edits (`isEditableTextChanged`).

**Fixed 2026-11-16, verified in the built-in browser, NOT committed:**
- Zoom and Edit Text toggle no longer reload from the last saved snapshot; the load effect carries live edits over, skips reloads when nothing changed (signature of page id, dataUrl, textItems, mode), and `zoom` is no longer a dependency (`zoomRef`). Pages have stable `id` and `srcIndex`.
- `FabricObject.customProperties` now includes `data`, so edited-text/cover/hotspot markers survive `toJSON()`; text items carry `itemKey`; `populateCanvas` + `rewireEditables` + `wireEditable` re-link covers and recreate hotspots for every item that is not edited, on any page, also after undo/redo.
- Undo stack now always ends with the current state and starts with the page as opened (undo disabled below 2 entries); snapshots drop the page backgroundImage (`serializeCanvas`).
- Add Text selects "Type here" (`selectAll`) and defaults to Helvetica; edited PDF text keeps serif/mono/sans family and bold/italic (real BaseFont name from `page.commonObjs`).
- Export copies untouched pages from the original PDF (text kept, size exact) and flattens only edited pages to images; blank untouched pages are real blank pages. Falls back to all-image if pdf-lib cannot open the original.
- Fixed a duplicate-hotspot bug (exitEditing fires both `editing:exited` and `modified`).

**Second pass 2026-11-16 (full tool test, all verified in browser + PDFKit render of the export, NOT committed):** tested draw, highlighter, rect/circle/line/arrow, properties panel, eraser, delete, undo/redo (+shortcuts), whiteout, add image, text colour/size, page move/delete/add, page switching keeps edits, export (3 pages, order, blank page). Found and fixed 6 bugs in `PdfEditorClient.tsx`:
- Properties panel was a flex column, so selecting an object shifted the page ~100px; the first drag moved the object 139px instead of 64. Panel is now a floating overlay (`absolute right-4 top-3`).
- Keyboard handler ran on form fields: Backspace in the font-size box (or site search) deleted the selected object. Now ignores INPUT/TEXTAREA/SELECT/contentEditable except fabric's hiddenTextarea.
- Paste forced originX/Y left/top, so pasted pen strokes/lines jumped half their size. Removed (now exactly +15,+15).
- Arrow was two loose objects (erase/move touched one half) and the head sat 6px off the shaft. Now one `Group` (shaft + head); panel colour/width apply to both (`panelColor`, Group branch in `updateSelectedProp`).
- Lines/arrows were nearly unclickable (2px hit box). `findAnnotationNear` adds 8px tolerance for the eraser and the select tool (only objects without `data`).
- White-out had a grey outline that showed on the saved PDF; now strokeWidth 0.
Test harness lesson: after focusing the header search box the page scrolls to top and later coordinate clicks/keys go to the wrong element (a stray Return navigated to another tool). Prefer JS `.click()` for toolbar buttons and re-screenshot before coordinate clicks.

**Third pass 2026-11-16 (scanned, Gujarati/Hindi, 200-page, mobile, remaining limits; verified in browser + PDFKit render, NOT committed):**
- Passed as-is: scanned (image-only) PDF loads, white-out + Add Text + export keep page size (export is a PNG, ~2.7x bigger than the scan); 60 and 200 page PDFs (load ~1 s, only first 3 pages rendered up front, others lazy; jump to page 150 instant; export 3 s, only the edited page flattened); typing Gujarati/Hindi in a text box renders correctly in the export; mobile layout (no sideways scroll, properties become a bottom sheet).
- Fixed: Edit Text mode was silent on scanned pages (now a floating amber notice, `textEditNotice`, absolutely positioned so it cannot shift the canvas); white cover was too short for Indic glyph marks (`COMPLEX_SCRIPT_RE`, extra top/bottom padding; `coverLeft/coverRight` reach unmapped glyphs); NUL chars from unmapped glyphs are stripped and the line flagged `lossy` (notice warns they can drop out; the lost "i" matra in Chrome/CoreText PDFs is a PDF limit, PDFKit shows the same); stale properties panel after New + new file (cleared selection); an edited line wrapped onto the line below (box now widens to the right page margin while typing, `EDIT_RIGHT_MARGIN_PX`, and shrinks to the text on exit); mobile: Save PDF was the 20th toolbar button off-screen, now also in the bottom bar on compact.
- Confirmed limits (left on purpose): page delete = no confirm, undo does not bring it back; "New" discards edits without asking; thumbnails never show edits; fill/stroke panel shows for images; edited text colour is always black (red sentence turns black); fixture note: macOS CoreText PDFs have broken ToUnicode for Gujarati (use headless Chrome `--print-to-pdf` for realistic Indic fixtures).
- Not tested: real phone touch (only mouse emulation), encrypted/huge-image PDFs, password PDFs in the editor.

**Fourth pass 2026-11-17 (the 5 remaining limits fixed; verified in browser + PDFKit render of the export, pushed as 4ef6f3a and live on thepdftools.site):**
- Page delete: no confirm, instead a 30 s "Page N deleted - Undo" bar (`deletedNotice`, `deletedPagesRef` stack of {page,index}); Undo restores the page whole (live edits, thumb) at its index and opens it; unloaded pages stay placeholders.
- "New": confirm dialog (`confirmState`, role=dialog, own modal; Escape / Keep editing) only when `docDirtyRef` (real edits via `snapshotHasRealEdits`, or page delete/move/add); Save PDF clears it; merely opening a line is not an edit.
- Thumbnails show edits: `PageData.thumb` (JPEG 300 px from the live canvas via `makeThumbnail`), redrawn 500 ms after any history change and on leaving the page (`thumbDirtyRef`).
- Properties panel: images show only Opacity; pen strokes/lines hide Fill; text says "Text Color".
- Edited text keeps its colour and the cover takes the background colour: `sampleTextColors` reads the rendered page (dominant bucket = background, most frequent far colour = ink; falls back to black/white when background is not flat). Page render canvases use `willReadFrequently: true` (GPU readback cost ~0.4-1.2 s per page otherwise).
- Found and fixed a real bug on the way: `loadSinglePage` used the list position as the PDF page number, so after deleting/moving pages, lazy pages (4+) loaded the wrong content. It now takes `(pageId, srcIndex)`.
- Still true: edited pages are flattened to PNG; undo is per page; pasted copies of edited text are plain boxes; one text colour per merged line.
- Test fixture: `make-limits.cjs` (6 pages, coloured text, white-on-dark banner) in the session scratchpad.

**Fifth pass 2026-11-17 (font changes when editing a line; pushed 10ef4ca and live):**
- Root cause: resume PDFs use embedded Calibri, the editor drew edited lines in Helvetica/Arial (about 10-15% wider, bigger-looking) so the line grew past the margin. Fix: `extractTextItemsFromTextLayer` reads `page.commonObjs.get(fontName).loadedName` (pdf.js already registered the embedded font in `document.fonts`) and the edit box uses `"g_d0_fN", <fallback stack>` (`TextItem.fontFace`); only for Latin-range text (`EMBEDDED_FONT_TEXT_RE`, never Indic) and only if the font measures within 0.9-1.1 of pdf.js's width. `charSpacing` fits the line to the PDF width (max 4%); `top = baseline - 0.879*fontSize` puts the baseline exactly on the PDF's. Verified: ink bbox of edited vs original within about 1 px on 6 PDFs.
- Same pass: lines lost their spaces (space-only pieces were dropped and widths were inflated by `0.45*fontSize*len`) -> real pdf.js widths, space pieces appended to the previous word; wide gaps become that many spaces (`MAX_GAP_SPACES`) so columns ("Languages   : HTML5") stay aligned; the merged line takes bold/italic/font from its longest piece, not "bold if any piece is".
- Toggling bold/italic off on a bold/italic embedded font swaps to the system fallback (`originalFontFamily`/`fallbackFontFamily` in `EditableTextData`), and the box is refit so it does not wrap.
- Test helpers: serve fixtures + `helpers.js` from a local CORS python server on 127.0.0.1:3199 (with POST /save) and drive the editor through the React-fiber fabric canvas.

**Known limits left (not fixed on purpose; the first five below are now fixed, see Fourth pass):** page delete has no confirm and no undo; thumbnails do not show edits; fill/stroke panel is shown for images too; edited pages are still flattened to PNG (an edited page loses its text layer); undo history is per page and resets when you change page; edited text colour is always black; pasted copies of edited text become plain boxes.

**Test file:** 3-page A4 PDF made with pdf-lib (`make-edit-pdf.cjs` in the old session scratchpad). Synthetic `mousedown` MouseEvents on `canvas.upper-canvas` drive fabric (pointerdown did not); reach the fabric canvas through the React fiber. See [[thepdftools-qa-findings-2026-11-14]].

**2026-11-26 table-edit fix (pushed 2026-11-26 as 68b0bcb):** editing a table cell merged the whole row into one text item (resume-style "wide gap becomes spaces" logic), so the white cover hid the vertical cell lines and neighbours shifted. Fixed in PdfEditorClient.tsx: (1) `mergeNearbyTextItems` splits at wide gaps that line up with gaps in rows up to 3 above/below (table columns, borderless too); (2) `sampleTextColors` detects table rules (dark line continuing past the text box) and sets `item.rulePad` so the cover stops short of lines, plus `item.maxRight` (cell right edge); (3) while editing, the text box is capped at the cell edge and shrinks (min 60 %) instead of wrapping/crossing lines. Tested on fpdf2 tables (normal and 4.6 mm tight rows): edited PDFs keep every line.
