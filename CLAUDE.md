# ThePDFTools: rules and handoff

> **User mate:** aa file Git ma chhe. Navi laptop par repo clone karo ane e folder Claude Code ma kholo, etle Claude aa file jate vanchshe. Setup na steps niche section 4 ma chhe.

**For Claude:** read this before doing anything, and do not ask the user to explain what is already written here. Facts are as of **2026-11-29**, so check `git status` and `git log` first. Update this file after each finished task or push.

## 1. Talking to the user

- Reply in **short, simple Gujarati/Hinglish in Latin letters**. Keep technical words (commit, push, deploy) in English.
- Messages are short and have typos. Read them generously.

| User says | Meaning |
|---|---|
| "Haa, karo" / "Haa, fix karo" | Yes, do what you just proposed |
| "Haa, push karo" / "tu kri de push" | Push to `main` (commit first if needed) |
| "Live deploy thayu?" | Check whether the deploy finished |
| "deploy thay gyu hoy to live ma check kri lo" | Test the change on the live site |
| "check kr" / "joi le" | Test it for real, not only read the code |
| "sudharo" / "proper kr" | Improve it |
| "baaki bija fix karo" | Fix the remaining items you listed |
| "biju kai jo user vdhe aevu" | Find what else would bring more users |
| "aapdi web ma ..." | In our own website |

## 2. Rules

1. **Improve what is already on the website.** Do not build a new site, app or project unless asked. (The user once said "ppttopdfconverter": they meant our `/ppt-to-pdf` tool, not a new project and not the site ppttopdfconverter.org.)
2. **Commit or push only when the user asks.** A yes for one push does not cover the next one.
3. **A push to `main` deploys the live site.** After a push, wait for the deploy, test on the live site and report.
4. Commits have gone straight on `main`. Message style: `type(scope): summary`. End with the attribution line the session gives.
5. Never commit `build.log`, `.env*` or `.DS_Store`. **The GitHub repo is public**, including this file and `docs/`: no passwords, keys, email addresses, personal details or traffic numbers in anything committed.
6. The user expects full testing ("100% proper"). Use real files on a production build, include Gujarati/Hindi and ₹ text, phone width, damaged and password-locked files. Say plainly what was not tested.
7. Page text and FAQs must match what the code really does. Check facts at primary sources before writing a blog post.
8. Tools process files in the visitor's browser. Do not add server uploads.
9. Ask first before: downloading anything, submitting anything to Google Search Console or another outside service, changing ads or analytics, or deleting files.

## 3. Project

- Folder: a clone of the GitHub repo (on the first laptop: `/Users/user/Documents/Aganik_pro/pdf`)
- GitHub: `aganiksuvagiya/thepdftools` (`main` is the source of truth)
- Live: https://www.thepdftools.site (Vercel)
- Next.js 14.2.5 App Router, TypeScript, Tailwind; about 124 pages (PDF, image, developer tools, blog, SEO pages)
- A tool is usually `app/<tool>/page.tsx` (SEO text, FAQ, JSON-LD) plus `<Name>Client.tsx`

| Area | Files |
|---|---|
| PDF compress | `app/pdf-compress/`, `lib/pdf-compress-engine.ts` |
| 100KB / 200KB compress | `lib/pdf-target-compress.ts`, `app/pdf-compress/ResultPreview.tsx`, `components/PdfCompressVariantPage.tsx` |
| PDF editor (fabric + pdf.js + pdf-lib) | `app/pdf-editor/PdfEditorClient.tsx` |
| PPT / Word / Excel to PDF | `app/ppt-to-pdf/pptx/`, `app/word-to-pdf/docx/`, `app/excel-to-pdf/xlsx/`, shared `lib/ooxml/` |
| PDF to Word / Excel | `app/pdf-to-word/pdfBlocks.ts` + `docxBuilder.ts`, `app/pdf-to-excel/extractTable.ts` |
| Unicode text in PDFs | `lib/textImage.ts`, `lib/jspdfUnicode.ts`, `lib/pdfTextLayer.ts`, `app/text-to-pdf/unicodePdf.ts` |
| Blog | `lib/blog.ts`, `app/blog/<slug>/page.tsx` |
| Ads and analytics (owner's decision) | `components/ThirdPartyScripts.tsx`, `AdsterraZone.tsx`, `SidePopupAd.tsx` |

**New blog post:** add a `buildPost({...})` entry at the top of `blogPosts` in `lib/blog.ts`, then write `app/blog/<slug>/page.tsx` by copying an existing post (ends with `<BlogFooterLinks ... />`). Index, category pages and sitemap pick it up.

An old local copy sits next to the project on the first laptop only (`pdf-backup-2026-11-14`, about 212 MB: an image-enhancer tool and a background-removal model that were never on GitHub). It is not in this repo. Use it only if asked.

## 4. Setup, build, run, deploy

**New laptop:** install Node (v22 was used), sign in to GitHub (the user does this), set the git user name and email, then:

```bash
git clone https://github.com/aganiksuvagiya/thepdftools.git
```

```bash
cd thepdftools && npm ci
```

There are no `.env` files; Vercel deploys from GitHub. Chat history, saved logins and Claude's memory do not come with the clone.

**Everyday commands:**

```bash
npx tsc --noEmit -p .
```

```bash
npx next build > build.log 2>&1
```

- Local server: start preview `prod-3100` from `.claude/launch.json` (`next start -p 3100`). Restart after each build and stop when done.
- `npm run build` also runs `prebuild`, which rewrites `lib/last-updated.json`. `npx next build` skips that. `next lint` is not used.
- Strange type errors after removing a route: the `.next` cache is stale.
- Deploy status: poll `https://api.github.com/repos/aganiksuvagiya/thepdftools/commits/<full-sha>/status` with `curl` in a background loop (60 requests per hour without login).

## 5. Code traps (each one caused a real bug or wasted time)

- `tsconfig.json` has no `target` (ES5): no `for...of` over Map, Set, strings or typed arrays; no `/.../u` regex literals.
- The production build renames classes: use `instanceof`, never `constructor.name` (this broke the form filler on the live site).
- pdf.js takes ownership of the buffer you pass: give it a copy.
- pdf.js and PptxGenJS are self-hosted in `public/vendor/`; do not go back to CDNs.
- Every pdf.js `getDocument` call must pass `isEvalSupported: false` (CVE-2024-4367: the vendored 4.0.379 can run JavaScript from a malicious PDF font otherwise).
- Every site URL must use `https://www.thepdftools.site`. Without `www`, canonicals looped with the redirect and Google did not index pages.
- Standard PDF fonts cannot write Gujarati, Hindi or ₹. In the hidden text layer, vowel signs need 0.25 em width, or macOS PDFKit drops the next letter (pdf.js does not show this).
- 100KB engine: do not add speck removal (it erases decimal points and i-dots). Keep shadowed phone-photo pages in tests. Judge by OCR, not only file size.
- PDF editor: `data` must stay in fabric `customProperties`; untouched pages are copied from the original on export; lazy page loading uses the source page index.

## 6. How testing was done

- Built-in browser, plus Playwright 1.49.0. The first laptop had it cached at `/Users/user/.npm/_npx/bbb8a2c4738e2b0c/node_modules`; on a new one, installing it is a download, so ask.
- Compressor test scripts and how to run them: [docs/testing/compress/README.md](docs/testing/compress/README.md).
- Make test files yourself (canvas + the project's pdf-lib). Check results with macOS PDFKit and Vision OCR (Swift).
- In automated browser tests, block ad and analytics requests: `/googlesyndication|doubleclick|googletagmanager|google-analytics|adservice|clarity\.ms/`.
- Wait for buttons or exact messages; many result phrases also appear in the page FAQ.
- Test scripts for other tools were in temporary folders and are gone.

## 7. Work done (all pushed and live unless said otherwise)

| Date (2026) | Commits | What |
|---|---|---|
| Nov 14 | `d213d5a` `d284f45` `98ea854` | PDF Protect real AES-256; editor page size and pt fonts; JPEG XL blog post |
| Nov 17 | `8ba3bcc` `43efa8f` `4ef6f3a` `10ef4ca` | QR, watermark, compress, upscaler, unlock, PDF to Word fixes; editor data loss, tools, undo, scanned/Indic/mobile, original fonts |
| Nov 20 to 25 | `b32890a` `a53130a` `06e0d3c` | Real PPT, Word and Excel to PDF engines |
| Nov 25 to 26 | `0ffeb51` `96e0e59` `81801d6` `24a7af6` `8c21c29` `9efce45` `68b0bcb` | www URLs and word counter; self-hosted libraries; better PDF to Excel and Word; Gujarati/Hindi text to PDF; editor table cells |
| Nov 26 to 27 | `9d6014d` `c402e90` `ce0d961` | All-tools QA fixes: form filler, redaction, Unicode PDFs, invoice extractor, PNG-image compression, highlight, selectable text, JPG output |
| Nov 27 | `51c738f` | Readable 100KB / 200KB compressor with black-and-white pages and preview |
| Nov 29 | `37584b3` | Clear message for damaged PDFs in the compressor |
| Dec 10 | `6d75010` | Next.js 14.2.35 and `npm audit fix` (38 to 17 audit findings); `isEvalSupported: false` on every pdf.js `getDocument` (CVE-2024-4367) |
| Dec 10 | `db0928d` | New titles/descriptions for PDF to Word, PDF to Excel, Word Counter, Resume Builder and the resume blog post, chosen from Search Console queries |
| Dec 11 | `81e4799` | `/compress-pdf-to-100kb`: longer title, 4-step how-to, page-style guide, use cases, readability and privacy sections, FAQ 4 to 8 (552 to 1,211 words); on-page H1 kept short via optional `heading` in `lib/pdf-compress-variants.ts` |
| Dec 11 | `fix(compress-target)` commit | 100KB / 200KB targets are now 100,000 / 200,000 bytes (`targetKB * 1000`), so results fit portals that count 1 KB as 1000 or 1024 bytes; target pages show sizes with 1 KB = 1000 bytes (main `/pdf-compress` still 1024); new FAQ on each page explains it |

## 8. Current state

Dec 10 titles: every word that had queries at position 20 or better was kept in the title or description; only words with no queries were dropped ("No Upload", "Create", "No Watermark" from titles). The user wants rankings to only go up: around Dec 24 to 31 compare each page's queries in Search Console with the 3 months before Dec 10, and put back a page's old title (`git show 6d75010:<file>`) if it dropped.

Dec 10: `6d75010` is pushed and live (Vercel deploy succeeded). Live checks: every tool chunk carries `isEvalSupported:!1`; PDF to Image and Word Counter work on a test PDF (local production build and live site). `@imgly/background-removal` is held at 1.4.5: 1.7.0 renamed the `"medium"` model and broke the build.

As of Nov 29 all code work is committed, pushed and live. `37584b3` was tested on the live site (Chromium): damaged, mislabelled, empty and cut-off files show the new message on the 100KB page and on `/pdf-compress`; password-locked files over the limit show the password message; 3-page / 100KB and 8-page / 200KB test scans stayed readable (99.7% of words by OCR).

## 9. Open items (not requested; ask before doing)

- `/repair-pdf` shows a technical message ("reading 'Pages'") for an unreadable file.
- The 200KB page can leave much of the limit unused (one test ended at 104 KB).
- Compress skips CMYK, palette, 16-bit and fax/JBIG2 images.
- PDF to Word drops pictures and multi-column layout.
- Tesseract (OCR) still loads from jsDelivr; self-hosting needs a download, so ask.
- PDF editor: edited pages become images; undo is per page; one text colour per line.
- PPT / Word / Excel engines: no animations, text boxes (Word), conditional formatting (Excel) or old `.ppt/.doc/.xls`. Tested only with script-made files, never real Office files; SmartArt untested.
- 17 npm audit findings left (Dec 10) need major upgrades: Next.js 15/16 (1 critical), pdfjs-dist 6, pptxgenjs, eslint 9+; `xlsx` has no npm fix (SheetJS ships fixes from its own site). The vendored pdf.js 4.0.379 is still old; upgrading it would remove the need for `isEvalSupported: false`.
- Not tested anywhere: iPhone/Safari, real phone touch, real phone photos. Latest changes were not tested in Firefox.

## 10. Google Search Console

- Property `sc-domain:thepdftools.site` (another site may open first). The user signs in themselves in the built-in browser.
- Dec 11: `https://www.thepdftools.site/sitemap.xml` submitted (read the same day, 130 pages). The old non-www sitemap is still listed; it was last read Jul 25.
- Dec 11: live test passed and indexing requested for `/pdf-to-word`, `/pdf-to-excel`, `/word-counter`, `/resume-builder` and `/blog/create-resume-online-free` (www canonical seen in every live test). Before that, Google had last crawled `/pdf-to-word` on Nov 19 and still saw the non-www canonical.
- Dec 11: `/pdf-split`, `/pdf-editor`, `/html-to-pdf` and `/pdf-form-filler` were "Crawled - currently not indexed" (last crawled in September). Live test passed (www canonical) and indexing requested for all four. If they are still not indexed in early January, add more page-specific content (real use cases, FAQ that matches the code).
- Ideas found on Dec 11, not started: `/compress-pdf-to-200kb` still has about 550 words (100KB page done Dec 11); new 50KB / 20KB / 500KB / 1MB pages (no Search Console data yet); PDF to Excel page content.
- Priority pages as of Nov 27: PDF to Excel, PDF to Word, PPT to PDF, Compress PDF to 100KB.
- Traffic numbers are deliberately not written here (public repo); read them in Search Console.

## 11. More detail

Longer notes on each piece of work: [docs/claude-notes/](docs/claude-notes/README.md).
