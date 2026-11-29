# Compressor browser tests

Scripts used to test the PDF compressor pages. They need Node, the project's packages (`npm ci`) and Playwright with Chromium. Installing Playwright is a download, so ask the user first.

- `PW` = the `node_modules` folder that holds `playwright` (version 1.49.0 was used).
- `WORK` = any empty folder outside the repository.
- Run from the repository root. For local runs, build and start the site on port 3100 first.

Make the test PDFs (do this first):

```bash
NODE_PATH="$PW" node docs/testing/compress/gen.js "$WORK/serve/scan"
```

Compress chosen cases (`route:file:style`, style is `auto`, `colour` or `bw`):

```bash
NODE_PATH="$PW" node docs/testing/compress/run.js "$WORK" http://localhost:3100 first compress-pdf-to-100kb:scan3.pdf:auto
```

Damaged, locked and good files on both compressor pages (also makes `tiny.pdf`):

```bash
NODE_PATH="$PW" node docs/testing/compress/broken.js "$WORK" https://www.thepdftools.site
```

Preview, page styles and phone width:

```bash
NODE_PATH="$PW" node docs/testing/compress/ui.js "$WORK" http://localhost:3100
```

`extra.js "$WORK"` checks extra live pages (run `run.js` or `ui.js` once first). `repair.js "$WORK"` shows the Repair PDF message locally (run `broken.js` first).

Readability score with macOS Vision OCR:

```bash
swiftc -O docs/testing/compress/ocr.swift -o "$WORK/ocrbin"
```

```bash
python3 docs/testing/compress/score.py "$WORK/ocrbin" "$WORK/serve/scan/scan3.json" "$WORK/dl/growth/first/100_scan3_auto"
```
