---
name: thepdftools-qa-findings-2026-11-14
description: "Functional QA of main (0df6935): all 5 confirmed bugs now fixed (committed and pushed 2026-11-17: 8ba3bcc tools, 43efa8f editor) plus extra fixes; what is still open"
metadata:
  node_type: memory
  type: project
  originSessionId: 58156244-7d92-43f4-9c28-b388fae83ee4
  modified: 2026-11-16T07:52:05.357Z
---

Full QA of main@0df6935 on 2026-11-14 (prod build, 125 routes, ~60 tools driven with real files, almost all pass). The 5 confirmed bugs were fixed in order; #1 is committed and pushed (d213d5a), **#2-#5 and the extras below are fixed and verified locally on 2026-11-16 but NOT committed or pushed** (user asked only to fix; commit/push still to be requested).

1. pdf-protect: real AES-256 via `@cantoo/pdf-lib` `doc.encrypt()` (committed, live-verified).
2. QR generator: now generated fully in the browser with the `qrcode` npm package (own canvas/SVG renderer in `QrGeneratorClient.tsx`); no request to api.qrserver.com any more; Wi-Fi payload escapes `\ ; , : "`. Verified: PNG and SVG both decode with Apple Vision to the exact payload.
3. image-watermark: decoded image now lives in state, so the preview and Apply work right after loading (was blank until a setting changed).
4. pdf-compress: new engine `lib/pdf-compress-engine.ts`. Default "smart" mode re-encodes embedded JPEGs and keeps text/links/forms (720 KB sample to 190 KB, text kept); never offers a file that is not smaller; optional "Convert pages to images" (old behaviour). The 100KB and 200KB variant pages pass `targetKB` (map in `components/PdfCompressVariantPage.tsx`) and escalate smart levels, then raster ladder, until under target. Page copy in `app/pdf-compress/page.tsx` was rewritten to match.
5. image-upscaler: uses `patchSize: 64, padding: 4`, so 1200x900 now runs the AI model (about 60 s, 2400x1800 output); shows a visible notice and "Resized (no AI)" label if it ever falls back; output size capped; model disposed.

**Extras fixed 2026-11-16:** pdf-unlock with a password now truly decrypts via `@cantoo/pdf-lib` (text kept; falls back to the image rebuild with a note); pdf-to-word writes a real .docx (JSZip, page breaks); the fixed ad rail `SidePopupAd` is not rendered on /pdf-editor (it covered the toolbar); all editor bugs listed in [[pdf-editor-qa-findings-2026-11-14]].

**Still open / not changed (on purpose):** pdf.js 4.0.379 and tesseract load from jsDelivr at runtime in many tools (bundling is a separate migration); AdSense and Google Analytics load on every page (owner's business decision); compress only recompresses JPEG images (PNG/Flate images untouched). **Not exercised:** heic-to-jpg, video-to-gif, pdf-highlight, pdf-form-filler, ai-invoice-extractor result, barcode downloads, page reordering.

**How to apply:** do not repeat the old claims (QR sends data out, compress always flattens). Testing trick: in the built-in browser, patch `HTMLAnchorElement.prototype.click` and `URL.createObjectURL` to capture downloads (the editor and compress revoke the blob URL right after click, so capture the Blob itself), POST blobs to a local CORS server, verify with Swift PDFKit/Vision. If the pane is hidden, replace `requestAnimationFrame` with setTimeout before loading a PDF into pdf.js/fabric. See [[project-toolkit-pro]].
