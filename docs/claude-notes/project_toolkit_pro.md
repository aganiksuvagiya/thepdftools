---
name: thepdftools-project-formerly-toolkit-pro
description: "ThePDFTools Next.js 14 in-browser PDF/image/dev tools site in /Users/user/Documents/Aganik_pro/pdf, synced to GitHub aganiksuvagiya/thepdftools main"
metadata:
  node_type: memory
  type: project
  originSessionId: 58156244-7d92-43f4-9c28-b388fae83ee4
  modified: 2026-11-14T12:23:46.751Z
---

/Users/user/Documents/Aganik_pro/pdf is a Next.js 14.2.5 (App Router, TypeScript, Tailwind) site, originally "ToolKit Pro", now **ThePDFTools** (domain `thepdftools.site`, package `free-online-tools`). All processing is client-side; no server uploads.

**Git:** On 2026-11-14 the folder was made a git repo and synced to `origin/main` of https://github.com/aganiksuvagiya/thepdftools.git (commit 0df6935, 2026-07-26). Other remote branches: ai-maker, backup, feature/pdf-editor, seo-optimization. Remote main has ~123 pages (PDF tools, image tools incl. real AI upscaler/background remover, dev tools, generators, SEO landing pages and ~25 blog post folders; `lib/` has blog/SEO helpers; sitemap scans `app/`).

**Backup of the old local copy** (Apr 2026, 8 pages, node_modules/.next excluded): /Users/user/Documents/Aganik_pro/pdf-backup-2026-11-14. It holds local-only work that exists on no remote branch: `app/image-enhancer` (brightness/contrast tool), `public/imgly` (self-hosted background-removal model, ~211 MB), `app/blog/data.ts`, `components/HowToSteps.tsx`, `ToolFeatures.tsx`, `CanvasImageFilterFix.tsx`. Port from there only if the user asks.

**Why:** the user wanted the local folder to match GitHub main ("Backup + sync main").

**How to apply:** treat remote main as the source of truth; check `git status`/`git log` before editing. Deps installed with `npm ci`; `tsc --noEmit` passes. Stale `.next` can cause bogus type errors after route removals, so delete it (gitignored cache). Nothing has been pushed from this folder.
